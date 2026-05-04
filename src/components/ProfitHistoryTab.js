"use client";

import { useState, useMemo } from "react";
import { Lock, Search, X } from "lucide-react";
import { getLocalDateString } from "@/lib/dateUtils";

const DATE_FILTERS = [
  { key: "all", label: "All" },
  { key: "today", label: "Today" },
  { key: "week", label: "This Week" },
  { key: "month", label: "This Month" },
];

function getDateBounds(filterKey) {
  const now = new Date();
  const todayStr = getLocalDateString(now);

  if (filterKey === "today") {
    return { start: todayStr, end: todayStr };
  }
  if (filterKey === "week") {
    const day = now.getDay(); // 0 = Sun
    const diffToMon = (day + 6) % 7; // days since last Monday
    const mon = new Date(now);
    mon.setDate(now.getDate() - diffToMon);
    const sun = new Date(mon);
    sun.setDate(mon.getDate() + 6);
    return {
      start: getLocalDateString(mon),
      end: getLocalDateString(sun),
    };
  }
  if (filterKey === "month") {
    const start = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const end = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;
    return { start, end };
  }
  return null; // "all"
}

export default function ProfitHistoryTab({ savedBills }) {
  const [query, setQuery] = useState("");
  const [dateFilter, setDateFilter] = useState("all");

  const filteredBills = useMemo(() => {
    let bills = savedBills.slice().reverse(); // newest first

    // ── Date filter ──────────────────────────────────────────────────────
    const bounds = getDateBounds(dateFilter);
    if (bounds) {
      bills = bills.filter((b) => {
        const d = b.date || "";
        return d >= bounds.start && d <= bounds.end;
      });
    }

    // ── Text search ──────────────────────────────────────────────────────
    const q = query.trim().toLowerCase();
    if (q) {
      bills = bills.filter(
        (b) =>
          (b.billNumber || "").toLowerCase().includes(q) ||
          (b.customerName || "").toLowerCase().includes(q) ||
          (b.phone || "").toLowerCase().includes(q) ||
          (b.vehicleName || "").toLowerCase().includes(q) ||
          (b.vehicleNumber || "").toLowerCase().includes(q)
      );
    }

    return bills;
  }, [savedBills, query, dateFilter]);

  const totalFilteredProfit = filteredBills.reduce((s, b) => s + b.totalProfit, 0);
  const totalFilteredAmount = filteredBills.reduce((s, b) => s + b.totalAmount, 0);

  return (
    <div className="animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex justify-between items-center mb-5">
        <h2 className="text-[24px] sm:text-[28px] font-black text-gray-900 tracking-tight">
          Profit History
        </h2>
        <span className="bg-brand-green-light text-brand-green px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
          <Lock size={12} /> Internal Only
        </span>
      </div>

      {/* Search + Date filters */}
      <div className="mb-4 space-y-3">
        {/* Search input */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
            <Search size={16} />
          </div>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search bill no, customer, phone, vehicle…"
            className="w-full bg-white border border-gray-200 rounded-2xl pl-10 pr-10 py-3 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-4 focus:ring-brand-blue/10 focus:border-brand-blue transition-all shadow-sm"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X size={15} />
            </button>
          )}
        </div>

        {/* Date filter chips */}
        <div className="flex gap-2 flex-wrap">
          {DATE_FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setDateFilter(f.key)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold border transition-all ${
                dateFilter === f.key
                  ? "bg-brand-blue text-white border-brand-blue shadow-md shadow-brand-blue/20"
                  : "bg-white text-gray-600 border-gray-200 hover:border-brand-blue/40 hover:text-brand-blue"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Totals strip (only when filtered) */}
      {(query || dateFilter !== "all") && filteredBills.length > 0 && (
        <div className="flex gap-3 mb-4">
          <div className="flex-1 bg-white border border-gray-100 rounded-2xl px-4 py-3 shadow-sm">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Filtered Sales</p>
            <p className="text-base font-black text-gray-900">₹{totalFilteredAmount.toLocaleString()}</p>
          </div>
          <div className="flex-1 bg-brand-green-light border border-brand-green/20 rounded-2xl px-4 py-3 shadow-sm">
            <p className="text-[10px] font-bold text-brand-green/70 uppercase tracking-wider flex items-center gap-1">
              <Lock size={9} /> Filtered Profit
            </p>
            <p className="text-base font-black text-brand-green">₹{totalFilteredProfit.toLocaleString()}</p>
          </div>
        </div>
      )}

      {/* Bills list */}
      {savedBills.length === 0 ? (
        <div className="text-center py-16 text-gray-400 font-medium">No bills saved yet.</div>
      ) : filteredBills.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-3xl mb-3">🔍</p>
          <p className="font-bold text-gray-700">No results found</p>
          <p className="text-sm text-gray-400 mt-1">Try a different search term or date range.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {/* Desktop header row */}
          <div className="hidden lg:grid grid-cols-12 gap-4 p-4 border-b border-gray-100 bg-gray-50 text-xs font-bold text-gray-500 uppercase tracking-wider">
            <div className="col-span-2">Date</div>
            <div className="col-span-3">Bill No</div>
            <div className="col-span-3">Customer</div>
            <div className="col-span-2 text-right">Amount</div>
            <div className="col-span-2 text-right text-brand-green">Profit</div>
          </div>

          <div className="divide-y divide-gray-100">
            {filteredBills.map((bill) => (
              <div
                key={bill.id}
                className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 items-center hover:bg-gray-50 transition-colors"
              >
                <div className="lg:col-span-2 flex justify-between lg:block">
                  <span className="lg:hidden text-xs font-bold text-gray-500 uppercase">Date</span>
                  <span className="text-sm font-medium text-gray-900">{bill.date}</span>
                </div>
                <div className="lg:col-span-3 flex justify-between lg:block">
                  <span className="lg:hidden text-xs font-bold text-gray-500 uppercase">Bill No</span>
                  <span className="text-sm text-gray-600">{bill.billNumber}</span>
                </div>
                <div className="lg:col-span-3 flex justify-between lg:block">
                  <span className="lg:hidden text-xs font-bold text-gray-500 uppercase">Customer</span>
                  <div>
                    <p className="text-sm font-bold text-gray-900">{bill.customerName || "—"}</p>
                    <p className="text-xs text-gray-500 uppercase">
                      {[bill.vehicleName, bill.vehicleNumber].filter(Boolean).join(" - ") || "—"}
                    </p>
                  </div>
                </div>
                <div className="lg:col-span-2 flex justify-between lg:block lg:text-right">
                  <span className="lg:hidden text-xs font-bold text-gray-500 uppercase">Amount</span>
                  <span className="text-sm font-bold text-gray-900">₹{bill.totalAmount.toLocaleString()}</span>
                </div>
                <div className="lg:col-span-2 flex justify-between lg:block lg:text-right">
                  <span className="lg:hidden text-xs font-bold text-gray-500 uppercase flex items-center gap-1">
                    <Lock size={10} /> Profit
                  </span>
                  <span className="text-sm font-bold text-brand-green">₹{bill.totalProfit.toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Footer count */}
          <div className="px-4 py-3 bg-gray-50 border-t border-gray-100 text-xs text-gray-400 font-medium">
            Showing {filteredBills.length} of {savedBills.length} bill{savedBills.length !== 1 ? "s" : ""}
          </div>
        </div>
      )}
    </div>
  );
}
