import { useState } from "react";
import { X, Lock, FileText, ChevronDown, ChevronUp, User, Phone, Car, Calendar, Receipt, TrendingUp, CreditCard } from "lucide-react";

export default function CustomerDetailModal({ isOpen, onClose, customer, bills, onViewCustomerBill, onViewProfitBill }) {
  const [expandedBills, setExpandedBills] = useState({});

  if (!isOpen || !customer) return null;

  const toggleBillExpand = (billId) => {
    setExpandedBills((prev) => ({
      ...prev,
      [billId]: !prev[billId]
    }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 md:p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full h-full md:h-[90vh] md:max-h-[800px] md:max-w-4xl md:rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-8 md:slide-in-from-bottom-0 md:zoom-in-95 duration-300">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 md:p-6 border-b border-gray-100 bg-white sticky top-0 z-10 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-brand-blue-light rounded-xl flex items-center justify-center text-brand-blue shrink-0">
              <User size={20} strokeWidth={2.5} />
            </div>
            <div>
              <h2 className="text-xl md:text-2xl font-black text-gray-900 tracking-tight leading-none">
                {customer.name || "Customer Details"}
              </h2>
              <p className="text-[13px] text-gray-500 font-medium mt-1">Customer History & Bills</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 bg-gray-50 hover:bg-gray-100 text-gray-500 rounded-full flex items-center justify-center transition-colors shrink-0"
          >
            <X size={20} strokeWidth={2.5} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-gray-50">
          
          {/* Customer Summary Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6">
            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-center">
              <div className="flex items-center gap-2 mb-2 text-gray-500">
                <Phone size={14} />
                <span className="text-[11px] font-bold uppercase tracking-wider">Phone</span>
              </div>
              <p className="text-[15px] font-bold text-gray-900 truncate">{customer.phone || "-"}</p>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-center">
              <div className="flex items-center gap-2 mb-2 text-gray-500">
                <Car size={14} />
                <span className="text-[11px] font-bold uppercase tracking-wider">Vehicle</span>
              </div>
              <p className="text-[15px] font-bold text-gray-900 truncate">
                {customer.vehicleName || "-"} {customer.vehicleNumber ? `(${customer.vehicleNumber})` : ""}
              </p>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-center">
              <div className="flex items-center gap-2 mb-2 text-gray-500">
                <Receipt size={14} />
                <span className="text-[11px] font-bold uppercase tracking-wider">Visits</span>
              </div>
              <p className="text-[15px] font-bold text-gray-900">{customer.visits}</p>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-center">
              <div className="flex items-center gap-2 mb-2 text-gray-500">
                <Calendar size={14} />
                <span className="text-[11px] font-bold uppercase tracking-wider">Last Visit</span>
              </div>
              <p className="text-[15px] font-bold text-gray-900">{customer.lastVisit}</p>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-center col-span-2 md:col-span-2">
              <div className="flex items-center gap-2 mb-2 text-gray-500">
                <CreditCard size={14} />
                <span className="text-[11px] font-bold uppercase tracking-wider">Total Spent</span>
              </div>
              <p className="text-xl font-black text-gray-900">₹{customer.totalSpent.toLocaleString()}</p>
            </div>
            <div className="bg-brand-green/10 border border-brand-green/20 p-4 rounded-2xl shadow-sm flex flex-col justify-center col-span-2 md:col-span-2">
              <div className="flex items-center gap-2 mb-2 text-brand-green">
                <TrendingUp size={14} />
                <span className="text-[11px] font-bold uppercase tracking-wider flex items-center gap-1">
                  <Lock size={10} /> Total Profit
                </span>
              </div>
              <p className="text-xl font-black text-brand-green">₹{customer.totalProfit.toLocaleString()}</p>
            </div>
          </div>

          {/* Bills List */}
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <FileText size={18} className="text-brand-blue" />
            Bill History ({bills.length})
          </h3>

          <div className="space-y-4">
            {bills.map((bill) => {
              const isExpanded = expandedBills[bill.id];
              return (
                <div key={bill.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden transition-all duration-200 hover:border-brand-blue/30 hover:shadow-md">
                  {/* Bill Header (Clickable for mobile expand) */}
                  <div className="p-4 md:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    
                    <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 items-center">
                      <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Date</p>
                        <p className="text-sm font-bold text-gray-900">{bill.date}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Bill No</p>
                        <p className="text-sm font-bold text-gray-700">{bill.billNumber}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Amount</p>
                        <p className="text-sm font-black text-gray-900">₹{bill.totalAmount.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                          <Lock size={10} /> Profit
                        </p>
                        <p className="text-sm font-black text-brand-green">₹{bill.totalProfit.toLocaleString()}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 border-t border-gray-100 md:border-0 pt-3 md:pt-0 mt-1 md:mt-0">
                      <button
                        onClick={() => onViewCustomerBill(bill)}
                        className="flex-1 md:flex-none bg-blue-50 text-brand-blue hover:bg-blue-100 px-3 py-2 rounded-xl text-xs font-bold transition-colors text-center"
                      >
                        Cust. Bill
                      </button>
                      <button
                        onClick={() => onViewProfitBill(bill)}
                        className="flex-1 md:flex-none bg-green-50 text-brand-green hover:bg-green-100 px-3 py-2 rounded-xl text-xs font-bold transition-colors text-center flex items-center justify-center gap-1"
                      >
                        <Lock size={12} /> Profit Bill
                      </button>
                      <button
                        onClick={() => toggleBillExpand(bill.id)}
                        className="w-9 h-9 bg-gray-50 text-gray-600 hover:bg-gray-100 rounded-xl flex items-center justify-center transition-colors shrink-0"
                      >
                        {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                      </button>
                    </div>
                  </div>

                  {/* Expanded Items */}
                  {isExpanded && (
                    <div className="bg-gray-50/80 border-t border-gray-100 p-4 md:p-5 animate-in slide-in-from-top-2 duration-200">
                      <h4 className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-3">Items ({bill.items?.length || 0})</h4>
                      <div className="space-y-2">
                        {bill.items?.map((item, idx) => (
                          <div key={item.id || idx} className="bg-white border border-gray-100 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="flex-1">
                              <p className="text-sm font-bold text-gray-900">{item.description}</p>
                              {item.note && <p className="text-xs text-gray-500 mt-0.5">{item.note}</p>}
                            </div>
                            <div className="flex items-center gap-4 sm:shrink-0 justify-between sm:justify-end border-t sm:border-0 border-gray-100 pt-2 sm:pt-0">
                              <div className="text-left sm:text-right">
                                <p className="text-[10px] font-bold text-gray-400 uppercase">Amount</p>
                                <p className="text-sm font-bold text-gray-900">₹{Number(item.amount).toLocaleString()}</p>
                              </div>
                              <div className="text-left sm:text-right">
                                <p className="text-[10px] font-bold text-brand-green/70 uppercase flex items-center gap-1 justify-end sm:justify-start">
                                  <Lock size={10} /> Profit
                                </p>
                                <p className="text-sm font-bold text-brand-green">₹{Number(item.profit).toLocaleString()}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
            
            {bills.length === 0 && (
              <div className="text-center py-8 text-gray-500 text-sm">No bill history found.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
