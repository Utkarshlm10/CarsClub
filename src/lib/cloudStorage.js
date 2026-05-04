/**
 * cloudStorage.js
 *
 * Cloud sync helpers that sit on top of the Supabase client.
 * Every function is fully defensive:
 *  – Returns a { ok, message } result object so callers never need to try/catch.
 *  – If Supabase is not configured, returns { ok: false, configured: false }
 *    and never throws.
 *
 * The existing localStorage layer is NOT touched here.
 */

import { supabase, isSupabaseReady } from "./supabaseClient";

// ── Config check ─────────────────────────────────────────────────────────────

/**
 * Returns true only when the Supabase client is initialised and a user is
 * currently signed in.  Safe to call at any time.
 */
export async function isSupabaseConfigured() {
  if (!isSupabaseReady || !supabase) {
    return { configured: false, reason: "env_missing" };
  }
  try {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data?.user) {
      return { configured: true, loggedIn: false, reason: "not_authenticated" };
    }
    return { configured: true, loggedIn: true, user: data.user };
  } catch (err) {
    return { configured: false, reason: "error", error: err?.message };
  }
}

// ── Internal helper ───────────────────────────────────────────────────────────

async function requireUser() {
  if (!isSupabaseReady || !supabase) return null;
  const { data } = await supabase.auth.getUser();
  return data?.user ?? null;
}

// ── Bills ─────────────────────────────────────────────────────────────────────

/**
 * Push every bill from localStorage to the cloud.
 * Existing cloud bills with the same bill_number are upserted.
 *
 * @param {Array} localBills  – the raw array from billStorage.getBills()
 * @returns {{ ok: boolean, synced: number, message: string }}
 */
export async function syncLocalBillsToCloud(localBills = []) {
  const user = await requireUser();
  if (!user) {
    return {
      ok: false,
      configured: isSupabaseReady,
      message: isSupabaseReady
        ? "You must be signed in to sync."
        : "Supabase is not configured.",
    };
  }

  if (!localBills.length) {
    return { ok: true, synced: 0, message: "No local bills to sync." };
  }

  let synced = 0;
  const errors = [];

  for (const bill of localBills) {
    try {
      // 1. Handle Customer
      let customerId = null;
      try {
        const customerName = bill.customerName || "Unknown Customer";
        const phone = bill.phone || null;
        const vehicleName = bill.vehicleName || null;
        const vehicleNumber = bill.vehicleNumber || null;

        let query = supabase.from("customers").select("id").eq("user_id", user.id);

        if (phone) {
          query = query.eq("phone", phone);
        } else if (vehicleNumber) {
          query = query.eq("vehicle_number", vehicleNumber);
        } else {
          query = query.eq("customer_name", customerName);
          if (vehicleName) {
            query = query.eq("vehicle_name", vehicleName);
          } else {
            query = query.is("vehicle_name", null);
          }
        }

        const { data: existingCustomers, error: searchErr } = await query;

        if (searchErr) {
          console.error(`Customer search error for bill ${bill.billNumber}:`, searchErr);
        }

        const customerPayload = {
          user_id: user.id,
          customer_name: customerName,
          phone: phone,
          vehicle_name: vehicleName,
          vehicle_number: vehicleNumber,
          updated_at: new Date().toISOString(),
        };

        if (existingCustomers && existingCustomers.length > 0) {
          const existingId = existingCustomers[0].id;
          const { error: updateErr } = await supabase
            .from("customers")
            .update(customerPayload)
            .eq("id", existingId);

          if (!updateErr) {
            customerId = existingId;
          } else {
            errors.push(`Customer update error for bill ${bill.billNumber}: ${updateErr.message}`);
          }
        } else {
          const { data: newCustomer, error: insertErr } = await supabase
            .from("customers")
            .insert([customerPayload])
            .select("id")
            .single();

          if (!insertErr && newCustomer) {
            customerId = newCustomer.id;
          } else if (insertErr) {
            errors.push(`Customer insert error for bill ${bill.billNumber}: ${insertErr.message}`);
          }
        }
      } catch (err) {
        errors.push(`Customer sync error for bill ${bill.billNumber}: ${err.message}`);
      }

      // 2. Upsert the bill row
      const billRow = {
        user_id: user.id,
        bill_number: bill.billNumber,
        bill_date: bill.date || null,
        total_amount: Number(bill.totalAmount) || 0,
        total_profit: Number(bill.totalProfit) || 0,
        status: "saved",
        customer_name: bill.customerName || null,
        phone: bill.phone || null,
        vehicle_name: bill.vehicleName || null,
        vehicle_number: bill.vehicleNumber || null,
      };

      if (customerId) {
        billRow.customer_id = customerId;
      }

      const { data: upserted, error: billErr } = await supabase
        .from("bills")
        .upsert(billRow, { onConflict: "user_id,bill_number" })
        .select("id")
        .single();

      if (billErr) {
        errors.push(`Bill ${bill.billNumber}: ${billErr.message}`);
        continue;
      }

      const cloudBillId = upserted.id;

      // 2. Delete old items for this bill and re-insert
      await supabase.from("bill_items").delete().eq("bill_id", cloudBillId);

      const items = (bill.items || []).map((item) => ({
        bill_id: cloudBillId,
        description: item.description || "",
        note: item.note || "",
        amount: Number(item.amount) || 0,
        profit: Number(item.profit) || 0,
      }));

      if (items.length) {
        const { error: itemsErr } = await supabase.from("bill_items").insert(items);
        if (itemsErr) {
          errors.push(`Items for bill ${bill.billNumber}: ${itemsErr.message}`);
        }
      }

      synced++;
    } catch (err) {
      errors.push(`Unexpected error on bill ${bill.billNumber}: ${err.message}`);
    }
  }

  if (errors.length) {
    return {
      ok: synced > 0,
      synced,
      message: `Synced ${synced}/${localBills.length} bills. Errors: ${errors.slice(0, 3).join("; ")}`,
    };
  }

  return { ok: true, synced, message: `${synced} bill(s) synced to cloud.` };
}

/**
 * Fetch all bills for the signed-in user, including their items.
 * Returns bills in the same shape that localStorage uses.
 *
 * @returns {{ ok: boolean, bills: Array, message: string }}
 */
export async function getCloudBills() {
  const user = await requireUser();
  if (!user) {
    return {
      ok: false,
      bills: [],
      configured: isSupabaseReady,
      message: isSupabaseReady
        ? "You must be signed in to load cloud bills."
        : "Supabase is not configured.",
    };
  }

  try {
    const { data: bills, error } = await supabase
      .from("bills")
      .select(`*, bill_items(*)`)
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) throw error;

    // Reshape to match the localStorage bill shape
    const shaped = (bills || []).map((b) => ({
      id: b.id,
      billNumber: b.bill_number,
      date: b.bill_date,
      createdAt: b.created_at,
      customerName: b.customer_name,
      phone: b.phone,
      vehicleName: b.vehicle_name,
      vehicleNumber: b.vehicle_number,
      totalAmount: Number(b.total_amount) || 0,
      totalProfit: Number(b.total_profit) || 0,
      status: b.status,
      items: (b.bill_items || []).map((i) => ({
        id: i.id,
        description: i.description,
        note: i.note,
        amount: Number(i.amount) || 0,
        profit: Number(i.profit) || 0,
      })),
    }));

    return { ok: true, bills: shaped, message: `${shaped.length} bill(s) loaded from cloud.` };
  } catch (err) {
    return { ok: false, bills: [], message: `Failed to load cloud bills: ${err.message}` };
  }
}

/**
 * Save a single new bill to the cloud.
 * @param {object} bill  – same shape as billStorage snapshot
 */
export async function saveBillToCloud(bill) {
  return syncLocalBillsToCloud([bill]);
}

/**
 * Update an existing bill in the cloud (overwrites by bill_number).
 * @param {object} bill
 */
export async function updateBillInCloud(bill) {
  return syncLocalBillsToCloud([bill]);
}

/**
 * Delete bills from the cloud by their UUID ids.
 * @param {string[]} billIds
 */
export async function deleteBillsFromCloud(billIds = []) {
  const user = await requireUser();
  if (!user) {
    return {
      ok: false,
      configured: isSupabaseReady,
      message: isSupabaseReady ? "You must be signed in." : "Supabase is not configured.",
    };
  }
  if (!billIds.length) return { ok: true, message: "Nothing to delete." };

  try {
    const { error } = await supabase
      .from("bills")
      .delete()
      .in("id", billIds)
      .eq("user_id", user.id);

    if (error) throw error;
    return { ok: true, message: `${billIds.length} bill(s) deleted from cloud.` };
  } catch (err) {
    return { ok: false, message: `Failed to delete: ${err.message}` };
  }
}

/**
 * Delete bills from the cloud by bill_number for the current user.
 * Local bills use client-generated ids, so bill_number is the durable key
 * shared by localStorage and Supabase upserts.
 *
 * @param {string[]} billNumbers
 */
export async function deleteBillsFromCloudByBillNumbers(billNumbers = []) {
  const user = await requireUser();
  if (!user) {
    return {
      ok: false,
      configured: isSupabaseReady,
      message: isSupabaseReady ? "You must be signed in." : "Supabase is not configured.",
    };
  }

  const numbers = [...new Set(billNumbers.filter(Boolean))];
  if (!numbers.length) return { ok: true, message: "Nothing to delete." };

  try {
    const { error } = await supabase
      .from("bills")
      .delete()
      .in("bill_number", numbers)
      .eq("user_id", user.id);

    if (error) throw error;
    return { ok: true, message: `${numbers.length} bill(s) deleted from cloud.` };
  } catch (err) {
    return { ok: false, message: `Failed to delete: ${err.message}` };
  }
}

// ── Settings ──────────────────────────────────────────────────────────────────

/**
 * Push local garage settings to the cloud (upsert by user_id).
 * @param {object} settings  – same shape as settingsStorage getSettings()
 */
export async function syncSettingsToCloud(settings) {
  const user = await requireUser();
  if (!user) {
    return {
      ok: false,
      configured: isSupabaseReady,
      message: isSupabaseReady ? "You must be signed in." : "Supabase is not configured.",
    };
  }

  try {
    const row = {
      user_id: user.id,
      garage_name: settings.garageName || null,
      subtitle: settings.subtitle || null,
      owner_name: settings.ownerName || null,
      phone: settings.phone || null,
      address: settings.address || null,
      gst_number: settings.gstNumber || null,
      bill_prefix: settings.billPrefix || "CC",
    };

    const { error } = await supabase
      .from("garage_settings")
      .upsert(row, { onConflict: "user_id" });

    if (error) throw error;
    return { ok: true, message: "Garage settings synced to cloud." };
  } catch (err) {
    return { ok: false, message: `Failed to sync settings: ${err.message}` };
  }
}

/**
 * Load garage settings for the signed-in user from the cloud.
 * @returns {{ ok: boolean, settings: object|null, message: string }}
 */
export async function getCloudSettings() {
  const user = await requireUser();
  if (!user) {
    return {
      ok: false,
      settings: null,
      configured: isSupabaseReady,
      message: isSupabaseReady ? "You must be signed in." : "Supabase is not configured.",
    };
  }

  try {
    const { data, error } = await supabase
      .from("garage_settings")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) throw error;
    if (!data) return { ok: true, settings: null, message: "No cloud settings found." };

    const settings = {
      garageName: data.garage_name,
      subtitle: data.subtitle,
      ownerName: data.owner_name,
      phone: data.phone,
      address: data.address,
      gstNumber: data.gst_number,
      billPrefix: data.bill_prefix,
    };

    return { ok: true, settings, message: "Cloud settings loaded." };
  } catch (err) {
    return { ok: false, settings: null, message: `Failed to load settings: ${err.message}` };
  }
}
