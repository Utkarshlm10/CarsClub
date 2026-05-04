import { Share2, Lock } from "lucide-react";

export default function ActionButtons({ onGenerateCustomerBill, onGenerateProfitBill }) {
  return (
    <div className="space-y-4 sm:space-y-0 sm:grid sm:grid-cols-2 sm:gap-4 pb-8 lg:pb-0">
      <button 
        onClick={onGenerateCustomerBill}
        className="w-full bg-brand-blue text-white rounded-2xl p-4 flex items-center justify-between shadow-[0_8px_16px_-6px_rgba(0,82,204,0.4)] hover:bg-blue-700 transition-all hover:-translate-y-0.5 active:translate-y-0"
      >
        <div className="text-left">
          <p className="text-base font-bold">Generate Customer Bill</p>
          <p className="text-xs text-blue-200 mt-0.5 font-medium">E-Bill for Customer</p>
        </div>
        <div className="bg-white/20 p-2 rounded-xl backdrop-blur-sm shrink-0">
          <Share2 size={20} />
        </div>
      </button>

      <button 
        onClick={onGenerateProfitBill}
        className="w-full bg-brand-green text-white rounded-2xl p-4 flex items-center justify-between shadow-[0_8px_16px_-6px_rgba(0,135,90,0.4)] hover:bg-green-700 transition-all hover:-translate-y-0.5 active:translate-y-0"
      >
        <div className="text-left">
          <p className="text-base font-bold">Generate Profit Bill</p>
          <p className="text-xs text-green-200 mt-0.5 font-medium">Internal Use</p>
        </div>
        <div className="bg-white/20 p-2 rounded-xl backdrop-blur-sm shrink-0">
          <Lock size={20} />
        </div>
      </button>
    </div>
  );
}
