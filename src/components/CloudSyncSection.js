"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Cloud,
  CloudOff,
  Upload,
  Download,
  RefreshCw,
  CheckCircle,
  XCircle,
  Loader2,
  LogIn,
  LogOut,
  UserPlus,
} from "lucide-react";
import { isSupabaseReady, supabase } from "@/lib/supabaseClient";
import {
  isSupabaseConfigured,
  syncLocalBillsToCloud,
  getCloudBills,
  syncSettingsToCloud,
  getCloudSettings,
} from "@/lib/cloudStorage";
import { getBills, saveBill } from "@/lib/billStorage";
import { getSettings, saveSettings } from "@/lib/settingsStorage";

/**
 * CloudSyncSection
 *
 * Standalone section rendered inside SettingsModal.
 * It does NOT replace localStorage; it only triggers manual cloud sync.
 */
export default function CloudSyncSection() {
  const [supabaseCloudSession, setSupabaseCloudSession] = useState(null); // null | { configured, loggedIn, user }
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [cloudAccount, setCloudAccount] = useState({ email: "", password: "" });
  const [feedback, setFeedback] = useState(null); // { type: "success"|"error", message }

  const showFeedback = (type, message) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback(null), 5000);
  };

  const checkStatus = useCallback(async () => {
    setChecking(true);
    try {
      const result = await isSupabaseConfigured();
      setSupabaseCloudSession(result);
    } catch {
      setSupabaseCloudSession({ configured: false, reason: "error" });
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      checkStatus();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [checkStatus]);

  const handleCloudSignIn = async (e) => {
    e.preventDefault();
    if (!isSupabaseReady || !supabase) {
      showFeedback("error", "Supabase is not configured.");
      return;
    }

    setAuthBusy(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: cloudAccount.email.trim(),
        password: cloudAccount.password,
      });
      if (error) {
        showFeedback("error", error.message);
        return;
      }
      setCloudAccount((current) => ({ ...current, password: "" }));
      await checkStatus();
      showFeedback("success", "Cloud account signed in.");
    } catch (err) {
      showFeedback("error", `Sign-in failed: ${err.message}`);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleCloudSignUp = async () => {
    if (!isSupabaseReady || !supabase) {
      showFeedback("error", "Supabase is not configured.");
      return;
    }

    setAuthBusy(true);
    try {
      const { error } = await supabase.auth.signUp({
        email: cloudAccount.email.trim(),
        password: cloudAccount.password,
      });
      if (error) {
        showFeedback("error", error.message);
        return;
      }
      setCloudAccount((current) => ({ ...current, password: "" }));
      await checkStatus();
      showFeedback("success", "Cloud account created. Check your email if confirmation is required.");
    } catch (err) {
      showFeedback("error", `Sign-up failed: ${err.message}`);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleCloudSignOut = async () => {
    if (!isSupabaseReady || !supabase) return;

    setAuthBusy(true);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        showFeedback("error", error.message);
        return;
      }
      await checkStatus();
      showFeedback("success", "Cloud account signed out.");
    } catch (err) {
      showFeedback("error", `Sign-out failed: ${err.message}`);
    } finally {
      setAuthBusy(false);
    }
  };

  /* ── Push local → cloud ─────────────────────────────────── */
  const handleSyncToCloud = async () => {
    setBusy(true);
    try {
      // Sync settings first
      const settings = getSettings();
      const settingsResult = await syncSettingsToCloud(settings);

      // Then sync all bills
      const bills = getBills();
      const billsResult = await syncLocalBillsToCloud(bills);

      if (billsResult.ok && settingsResult.ok) {
        showFeedback(
          "success",
          `${billsResult.message} Settings saved.`
        );
      } else {
        const msg =
          !settingsResult.ok
            ? settingsResult.message
            : billsResult.message;
        showFeedback("error", msg);
      }
    } catch (err) {
      showFeedback("error", `Sync failed: ${err.message}`);
    } finally {
      setBusy(false);
    }
  };

  /* ── Pull cloud → local ─────────────────────────────────── */
  const handleLoadFromCloud = async () => {
    if (
      !confirm(
        "Load cloud data? This will merge cloud bills into your local storage."
      )
    )
      return;

    setBusy(true);
    try {
      // Load bills
      const billsResult = await getCloudBills();
      if (billsResult.ok && billsResult.bills.length > 0) {
        for (const bill of billsResult.bills) {
          saveBill(bill); // merges by billNumber
        }
      }

      // Load settings (only non-auth fields)
      const settingsResult = await getCloudSettings();
      if (settingsResult.ok && settingsResult.settings) {
        const current = getSettings();
        // Preserve local login credentials
        saveSettings({
          ...current,
          ...settingsResult.settings,
          userId: current.userId,
          password: current.password,
        });
      }

      if (billsResult.ok) {
        showFeedback(
          "success",
          billsResult.message + " Reload the page to see updates."
        );
      } else {
        showFeedback("error", billsResult.message);
      }
    } catch (err) {
      showFeedback("error", `Load failed: ${err.message}`);
    } finally {
      setBusy(false);
    }
  };

  // ── Render ────────────────────────────────────────────────

  const isConnected = supabaseCloudSession?.configured && supabaseCloudSession?.loggedIn;
  const isConfigured = supabaseCloudSession?.configured;

  return (
    <div className="mt-2">
      {/* Section header */}
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-2">
          {isConnected ? (
            <Cloud size={15} className="text-brand-blue" />
          ) : (
            <CloudOff size={15} className="text-gray-400" />
          )}
          <h3 className="text-sm font-bold text-gray-800">Cloud Sync</h3>
        </div>

        <button
          onClick={checkStatus}
          disabled={checking}
          className="p-1 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-40"
          title="Refresh status"
        >
          <RefreshCw
            size={13}
            className={`text-gray-400 ${checking ? "animate-spin" : ""}`}
          />
        </button>
      </div>

      {/* Helper text */}
      <p className="text-xs text-gray-500 leading-relaxed mb-4">
        Cloud sync keeps your bill history safe across devices. Requires a
        Supabase account and sign-in.
      </p>

      {/* Status pill */}
      {checking ? (
        <div className="flex items-center gap-2 text-xs text-gray-400 mb-4">
          <Loader2 size={13} className="animate-spin" />
          Checking connection…
        </div>
      ) : (
        <div
          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold mb-4 border ${isConnected
            ? "bg-green-50 text-green-700 border-green-200"
            : isConfigured
              ? "bg-amber-50 text-amber-700 border-amber-200"
              : "bg-gray-100 text-gray-500 border-gray-200"
            }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${isConnected
              ? "bg-green-500"
              : isConfigured
                ? "bg-amber-500"
                : "bg-gray-400"
              }`}
          />
          {isConnected
            ? `Connected · ${supabaseCloudSession.user?.email ?? "signed in"}`
            : isConfigured
              ? "Supabase configured · not signed in"
              : "Not configured"}
        </div>
      )}

      {/* Feedback banner */}
      {feedback && (
        <div
          className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium mb-4 border ${feedback.type === "success"
            ? "bg-green-50 text-green-700 border-green-200"
            : "bg-red-50 text-red-600 border-red-200"
            }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle size={16} className="shrink-0" />
          ) : (
            <XCircle size={16} className="shrink-0" />
          )}
          {feedback.message}
        </div>
      )}

      {/* Action cards – always visible; buttons disabled if not connected */}
      <div className="grid grid-cols-1 gap-3">
        {isConfigured && !checking && (
          <div className="bg-white border border-gray-200 rounded-2xl p-4">
            <div className="flex items-center justify-between gap-3 mb-3">
              <div>
                <p className="text-sm font-bold text-gray-900">Cloud Account</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {isConnected ? "Signed in for cloud sync only." : "Sign in to enable cloud sync buttons."}
                </p>
              </div>
              {isConnected && (
                <button
                  type="button"
                  onClick={handleCloudSignOut}
                  disabled={authBusy}
                  className="shrink-0 bg-gray-100 text-gray-700 px-3 py-2 rounded-xl text-xs font-bold hover:bg-gray-200 active:scale-95 transition-all disabled:opacity-40 flex items-center gap-1.5"
                >
                  {authBusy ? <Loader2 size={13} className="animate-spin" /> : <LogOut size={13} />}
                  Sign out
                </button>
              )}
            </div>

            {!isConnected && (
              <form onSubmit={handleCloudSignIn} className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="email"
                  value={cloudAccount.email}
                  onChange={(e) => setCloudAccount({ ...cloudAccount, email: e.target.value })}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue transition-all"
                  placeholder="Email"
                  required
                />
                <input
                  type="password"
                  value={cloudAccount.password}
                  onChange={(e) => setCloudAccount({ ...cloudAccount, password: e.target.value })}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue transition-all"
                  placeholder="Password"
                  required
                />
                <button
                  type="submit"
                  disabled={authBusy}
                  className="bg-brand-blue text-white px-4 py-2 rounded-xl text-xs font-bold shadow-sm shadow-brand-blue/20 hover:bg-blue-700 active:scale-95 transition-all disabled:opacity-40 flex items-center justify-center gap-1.5"
                >
                  {authBusy ? <Loader2 size={13} className="animate-spin" /> : <LogIn size={13} />}
                  Sign in
                </button>
                <button
                  type="button"
                  onClick={handleCloudSignUp}
                  disabled={authBusy}
                  className="bg-white text-gray-700 border border-gray-300 px-4 py-2 rounded-xl text-xs font-bold hover:bg-gray-100 active:scale-95 transition-all disabled:opacity-40 flex items-center justify-center gap-1.5"
                >
                  <UserPlus size={13} />
                  Create account
                </button>
              </form>
            )}
          </div>
        )}

        {/* Sync local → cloud */}
        <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 flex items-start gap-3">
          <div className="w-9 h-9 bg-white rounded-xl shadow-sm border border-blue-100 flex items-center justify-center text-brand-blue shrink-0 mt-0.5">
            <Upload size={16} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-gray-900">Sync Local Data to Cloud</p>
            <p className="text-xs text-gray-500 mt-0.5 leading-snug">
              Upload all local bills and settings to your cloud account.
            </p>
          </div>
          <button
            onClick={handleSyncToCloud}
            disabled={busy || !isConnected}
            className="shrink-0 self-center bg-brand-blue text-white px-4 py-2 rounded-xl text-xs font-bold shadow-sm shadow-brand-blue/20 hover:bg-blue-700 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5"
          >
            {busy ? <Loader2 size={13} className="animate-spin" /> : <Upload size={13} />}
            Sync
          </button>
        </div>

        {/* Load cloud → local */}
        <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4 flex items-start gap-3">
          <div className="w-9 h-9 bg-white rounded-xl shadow-sm border border-gray-200 flex items-center justify-center text-gray-500 shrink-0 mt-0.5">
            <Download size={16} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-gray-900">Load Cloud Data</p>
            <p className="text-xs text-gray-500 mt-0.5 leading-snug">
              Merge cloud bills and settings into this device&apos;s local storage.
            </p>
          </div>
          <button
            onClick={handleLoadFromCloud}
            disabled={busy || !isConnected}
            className="shrink-0 self-center bg-white text-gray-700 border border-gray-300 px-4 py-2 rounded-xl text-xs font-bold hover:bg-gray-100 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5"
          >
            {busy ? <Loader2 size={13} className="animate-spin" /> : <Download size={13} />}
            Load
          </button>
        </div>

        {/* Not configured helper */}
        {!isConfigured && !checking && (
          <div className="bg-gray-50 border border-dashed border-gray-300 rounded-2xl p-4 text-xs text-gray-500 leading-relaxed">
            <p className="font-bold text-gray-700 mb-1">How to enable Cloud Sync:</p>
            <ol className="list-decimal list-inside space-y-0.5">
              <li>Create a free account at <span className="font-mono">supabase.com</span></li>
              <li>Copy your Project URL and Anon Key</li>
              <li>Add them to <span className="font-mono">.env.local</span> as<br />
                <span className="font-mono text-[10px] bg-gray-100 px-1 py-0.5 rounded mt-0.5 block">
                  NEXT_PUBLIC_SUPABASE_URL=…<br />
                  NEXT_PUBLIC_SUPABASE_ANON_KEY=…
                </span>
              </li>
              <li>Run the SQL in <span className="font-mono">supabase/schema.sql</span></li>
              <li>Restart the dev server</li>
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}
