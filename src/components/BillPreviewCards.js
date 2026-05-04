import { Receipt, FileSpreadsheet } from "lucide-react";

export default function BillPreviewCards({ itemsCount, totalAmount, totalProfit, onPreviewCustomerBill, onPreviewProfitBill }) {
  const billNumber = "AB-2025-0518-001";
  
  return (
    <div className="space-y-3 mb-6">
      <h2 className="text-sm md:text-base font-bold text-gray-800 mb-2 px-1">Bill Preview</h2>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
        <button 
          onClick={onPreviewCustomerBill}
          className="w-full bg-white border border-brand-blue/20 rounded-xl p-4 flex items-center justify-between shadow-sm relative overflow-hidden hover:bg-brand-blue-light/20 transition-colors text-left"
        >
          <div className="absolute left-0 top-0 bottom-0 w-1 bg-brand-blue"></div>
          <div className="flex items-center gap-3">
            <div className="bg-brand-blue-light p-2 rounded-lg text-brand-blue">
              <Receipt size={20} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-900">Customer Bill</h3>
              <p className="text-[11px] md:text-xs text-gray-500 mt-0.5">{billNumber} • {itemsCount} items</p>
            </div>
          </div>
          <div className="text-right ml-2">
            <p className="text-sm font-bold text-brand-blue">₹{totalAmount.toLocaleString()}</p>
          </div>
        </button>

        <button 
          onClick={onPreviewProfitBill}
          className="w-full bg-white border border-brand-green/20 rounded-xl p-4 flex items-center justify-between shadow-sm relative overflow-hidden hover:bg-brand-green-light/20 transition-colors text-left"
        >
          <div className="absolute left-0 top-0 bottom-0 w-1 bg-brand-green"></div>
          <div className="flex items-center gap-3">
            <div className="bg-brand-green-light p-2 rounded-lg text-brand-green">
              <FileSpreadsheet size={20} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                Profit Bill
                <span className="bg-brand-green-light text-brand-green px-1.5 py-0.5 rounded text-[8px] font-bold tracking-wider uppercase">Internal</span>
              </h3>
              <p className="text-[11px] md:text-xs text-gray-500 mt-0.5">{billNumber} • {itemsCount} items</p>
            </div>
          </div>
          <div className="text-right ml-2">
            <p className="text-sm font-bold text-brand-green">₹{totalProfit.toLocaleString()}</p>
          </div>
        </button>
      </div>
    </div>
  );
}
