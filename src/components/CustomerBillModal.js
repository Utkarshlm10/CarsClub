import { useState } from "react";
import { X, Printer, Download, MessageCircle, Wrench } from "lucide-react";
import generateCustomerBillPdf from "@/lib/generateCustomerBillPdf";
import { saveBill } from "@/lib/billStorage";
import Image from "next/image";

export default function CustomerBillModal({ isOpen, onClose, customerInfo, items, totalAmount, billNumber }) {
  if (!isOpen) return null;

  const handlePrint = async () => {
    await generateCustomerBillPdf({ customerInfo, items, totalAmount, billNumber, action: "open" });
  };

  const handleDownload = async () => {
    await generateCustomerBillPdf({ customerInfo, items, totalAmount, billNumber, action: "download" });
  };

  const handleShare = () => {
    alert("WhatsApp sharing will be added next");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 pb-safe bg-gray-900/60 backdrop-blur-sm print:bg-white print:p-0 print:block">
      {/* Modal Container */}
      <div className="bg-white w-full max-w-2xl max-h-full rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200 print:shadow-none print:w-full print:max-w-full print:h-auto print:overflow-visible print:rounded-none">
        
        {/* Header - Hidden when printing since we have the bill header */}
        <div className="flex justify-between items-center p-4 border-b border-gray-100 bg-gray-50/50 print:hidden shrink-0">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <span className="w-2 h-6 bg-brand-blue rounded-full inline-block"></span>
            Customer Bill Preview
          </h2>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-700 bg-white rounded-full border border-gray-200 hover:bg-gray-50 transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Scrollable Bill Content */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8 print:p-0 print:overflow-visible">
          {/* Bill Header */}
          <div className="flex justify-between items-start mb-8 border-b border-gray-100 pb-6">
            <div className="flex items-center gap-3">
              <div className="relative w-32 h-12 print:w-40 print:h-14 shrink-0">
                <Image 
                  src="/branding/cars-club-logo.png" 
                  alt="Cars Club" 
                  fill 
                  className="object-contain object-left"
                  priority
                />
              </div>
            </div>
            <div className="text-right">
              <h2 className="text-xl font-bold text-gray-800 uppercase tracking-wider mb-1">Invoice</h2>
              <p className="text-sm font-semibold text-gray-600">{billNumber}</p>
              <p className="text-xs text-gray-500 mt-1">
                {new Date(customerInfo.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
              </p>
            </div>
          </div>

          {/* Customer Details */}
          <div className="bg-gray-50 rounded-xl p-5 mb-8 border border-gray-100 print:bg-white print:border-gray-300">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Billed To</h3>
            <div className="grid grid-cols-2 gap-y-3 gap-x-4">
              <div>
                <p className="text-[10px] text-gray-500 uppercase font-semibold">Customer Name</p>
                <p className="text-sm font-bold text-gray-900">{customerInfo.name || "-"}</p>
              </div>
              <div>
                <p className="text-[10px] text-gray-500 uppercase font-semibold">Phone Number</p>
                <p className="text-sm font-bold text-gray-900">{customerInfo.phone || "-"}</p>
              </div>
              <div>
                <p className="text-[10px] text-gray-500 uppercase font-semibold">Vehicle</p>
                <p className="text-sm font-bold text-gray-900 break-words">{customerInfo.vehicleName || "-"}</p>
              </div>
              <div>
                <p className="text-[10px] text-gray-500 uppercase font-semibold">Vehicle Number</p>
                <p className="text-sm font-bold text-gray-900 uppercase">{customerInfo.vehicleNumber || "-"}</p>
              </div>
            </div>
          </div>

          {/* Items Table */}
          <div className="mb-8">
            <div className="grid grid-cols-12 gap-2 border-b-2 border-gray-200 pb-2 mb-3 text-[11px] font-bold text-gray-500 uppercase tracking-wider px-2">
              <div className="col-span-1 text-center">#</div>
              <div className="col-span-8">Description</div>
              <div className="col-span-3 text-right">Amount</div>
            </div>
            
            <div className="space-y-1">
              {items.map((item, index) => (
                <div key={item.id} className="grid grid-cols-12 gap-2 py-3 px-2 border-b border-gray-100 items-center">
                  <div className="col-span-1 text-center text-xs font-semibold text-gray-400">
                    {index + 1}
                  </div>
                  <div className="col-span-8">
                    <p className="text-sm font-bold text-gray-800">{item.description}</p>
                    {item.note && <p className="text-xs text-gray-500 mt-0.5">{item.note}</p>}
                  </div>
                  <div className="col-span-3 text-right text-sm font-bold text-gray-900">
                    ₹{Number(item.amount).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Total Section */}
          <div className="flex justify-end pt-4">
            <div className="w-full sm:w-1/2 bg-brand-blue-light/30 rounded-xl p-4 border border-brand-blue/20 print:border-brand-blue">
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm font-bold text-brand-blue uppercase tracking-wider">Total Amount</span>
                <span className="text-2xl font-black text-brand-blue">₹{totalAmount.toLocaleString()}</span>
              </div>
            </div>
          </div>
          
          <div className="mt-12 text-center text-xs text-gray-400 font-medium pb-4">
            Thank you for choosing Cars Club!
          </div>
        </div>

        {/* Footer Actions - Hidden when printing */}
        <div className="p-4 sm:p-5 border-t border-gray-100 bg-gray-50/50 flex flex-wrap gap-3 print:hidden shrink-0">
          <button 
            onClick={onClose}
            className="flex-1 sm:flex-none py-2.5 px-4 bg-white border border-gray-200 text-gray-700 rounded-xl text-sm font-bold hover:bg-gray-50 transition-colors"
          >
            Close
          </button>
          
          <div className="flex flex-1 gap-2 sm:gap-3 sm:justify-end">
            <button 
              onClick={handlePrint}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 py-2.5 px-4 bg-white border border-gray-200 text-gray-700 rounded-xl text-sm font-bold hover:bg-gray-50 transition-colors"
            >
              <Printer size={16} />
              <span className="hidden sm:inline">Print</span>
            </button>
            <button 
              onClick={handleDownload}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 py-2.5 px-4 bg-white border border-gray-200 text-gray-700 rounded-xl text-sm font-bold hover:bg-gray-50 transition-colors"
            >
              <Download size={16} />
              <span className="hidden sm:inline">PDF</span>
            </button>
            <button 
              onClick={handleShare}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 py-2.5 px-6 bg-[#25D366] text-white rounded-xl text-sm font-bold hover:bg-[#1ebd5a] transition-colors shadow-md shadow-[#25D366]/20"
            >
              <MessageCircle size={18} />
              <span>Share</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
