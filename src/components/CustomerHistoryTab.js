"use client";

import { useState, useMemo } from "react";
import { Lock, Search, X } from "lucide-react";

export default function CustomerHistoryTab({
  savedBills,
  onViewCustomer,
  onDeleteCustomer,
}) {
  const [query, setQuery] = useState("");

  // Build customer map (same logic as before, unchanged)
  const allCustomers = useMemo(() => {
    const customerMap = {};
    savedBills.forEach((b) => {
      const customerKey =
        b.phone?.trim() ||
        b.vehicleNumber?.trim() ||
        `${b.customerName || "Unknown"}-${b.vehicleName || ""}` ||
        b.id;

      if (!customerMap[customerKey]) {
        customerMap[customerKey] = {
          key: customerKey,
          name: b.customerName,
          phone: b.phone,
          vehicleName: b.vehicleName,
          vehicleNumber: b.vehicleNumber,
          visits: 0,
          totalSpent: 0,
          totalProfit: 0,
          lastVisit: b.date,
          lastDateVal: b.createdAt || b.date,
          billNumbers: [],
        };
      }

      customerMap[customerKey].visits += 1;
      customerMap[customerKey].totalSpent += b.totalAmount;
      customerMap[customerKey].totalProfit += b.totalProfit;
      customerMap[customerKey].billNumbers.push(b.billNumber || "");

      const currentVal = b.createdAt || b.date;
      if (currentVal > customerMap[customerKey].lastDateVal) {
        customerMap[customerKey].lastVisit = b.date;
        customerMap[customerKey].lastDateVal = currentVal;
        customerMap[customerKey].name = b.customerName;
        customerMap[customerKey].phone = b.phone;
        customerMap[customerKey].vehicleName = b.vehicleName;
        customerMap[customerKey].vehicleNumber = b.vehicleNumber;
      }
    });

    return Object.values(customerMap).sort((a, b) => b.totalSpent - a.totalSpent);
  }, [savedBills]);

  // Apply search filter
  const filteredCustomers = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allCustomers;

    return allCustomers.filter(
      (c) =>
        (c.name || "").toLowerCase().includes(q) ||
        (c.phone || "").toLowerCase().includes(q) ||
        (c.vehicleName || "").toLowerCase().includes(q) ||
        (c.vehicleNumber || "").toLowerCase().includes(q) ||
        c.billNumbers.some((bn) => bn.toLowerCase().includes(q))
    );
  }, [allCustomers, query]);

  return (
    <div className="animate-in fade-in duration-300">
      {/* Header */}
      <h2 className="text-[24px] sm:text-[28px] font-black text-gray-900 mb-5 tracking-tight">
        Customer History
      </h2>

      {/* Search */}
      <div className="relative mb-4">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
          <Search size={16} />
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name, phone, vehicle, bill no…"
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

      {/* List */}
      {allCustomers.length === 0 ? (
        <div className="text-center py-16 text-gray-400 font-medium">No customers yet.</div>
      ) : filteredCustomers.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-3xl mb-3">🔍</p>
          <p className="font-bold text-gray-700">No customers found</p>
          <p className="text-sm text-gray-400 mt-1">
            Try searching by name, phone, vehicle, or bill number.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Desktop column headers */}
            <div className="hidden lg:contents">
              <div className="col-span-3 text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 px-4">
                Customer
              </div>
              <div className="col-span-2 text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                Contact
              </div>
              <div className="col-span-1 text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 text-center">
                Visits
              </div>
              <div className="col-span-2 text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 text-right">
                Total Spent
              </div>
              <div className="col-span-2 text-xs font-bold text-brand-green uppercase tracking-wider mb-2 text-right flex items-center justify-end gap-1">
                <Lock size={12} /> Profit
              </div>
              <div className="col-span-2 text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 text-right px-4">
                Actions
              </div>
            </div>

            {filteredCustomers.map((c, i) => (
              <div
                key={i}
                className="col-span-1 lg:col-span-12 bg-white lg:bg-transparent rounded-2xl lg:rounded-none border border-gray-100 lg:border-0 lg:border-b p-4 lg:py-4 lg:px-0 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center shadow-sm lg:shadow-none hover:bg-gray-50 transition-colors"
              >
                <div className="lg:col-span-3 lg:px-4">
                  <p className="text-sm font-bold text-gray-900">{c.name || "Unknown Customer"}</p>
                  <p className="text-xs text-gray-500 mt-0.5">Last: {c.lastVisit}</p>
                </div>
                <div className="lg:col-span-2 flex justify-between lg:block">
                  <span className="lg:hidden text-xs font-bold text-gray-500 uppercase">Contact</span>
                  <div>
                    <p className="text-sm text-gray-600">{c.phone?.trim() ? c.phone : "No phone"}</p>
                    <p className="text-xs text-gray-500 uppercase mt-0.5">
                      {c.vehicleName?.trim() ? c.vehicleName : "No vehicle name"} -{" "}
                      {c.vehicleNumber?.trim() ? c.vehicleNumber : "No vehicle number"}
                    </p>
                  </div>
                </div>
                <div className="lg:col-span-1 flex justify-between lg:block lg:text-center">
                  <span className="lg:hidden text-xs font-bold text-gray-500 uppercase">Visits</span>
                  <span className="text-sm font-bold bg-gray-100 text-gray-700 px-2.5 py-1 rounded-lg inline-block">
                    {c.visits}
                  </span>
                </div>
                <div className="lg:col-span-2 flex justify-between lg:block lg:text-right">
                  <span className="lg:hidden text-xs font-bold text-gray-500 uppercase">Total Spent</span>
                  <span className="text-sm font-bold text-gray-900">₹{c.totalSpent.toLocaleString()}</span>
                </div>
                <div className="lg:col-span-2 flex justify-between lg:block lg:text-right">
                  <span className="lg:hidden text-xs font-bold text-brand-green flex items-center gap-1 uppercase">
                    <Lock size={10} /> Profit
                  </span>
                  <span className="text-sm font-bold text-brand-green">₹{c.totalProfit.toLocaleString()}</span>
                </div>
                <div className="lg:col-span-2 flex justify-end gap-2 mt-2 pt-3 border-t border-gray-100 lg:mt-0 lg:pt-0 lg:border-0 lg:px-4">
                  <button
                    onClick={() => onViewCustomer(c)}
                    className="bg-blue-50 text-brand-blue hover:bg-blue-100 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors flex-1 lg:flex-none text-center"
                  >
                    View
                  </button>
                  <button
                    onClick={() => onDeleteCustomer(c)}
                    className="bg-red-50 text-red-600 hover:bg-red-100 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors flex-1 lg:flex-none text-center"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Footer count when searching */}
          {query && (
            <p className="text-xs text-gray-400 font-medium mt-4 text-center">
              Showing {filteredCustomers.length} of {allCustomers.length} customer
              {allCustomers.length !== 1 ? "s" : ""}
            </p>
          )}
        </>
      )}
    </div>
  );
}
