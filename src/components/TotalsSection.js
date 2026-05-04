export default function TotalsSection({ totalAmount, totalProfit }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-4 mb-4 lg:mb-6">
      <div className="bg-brand-blue rounded-2xl p-4 lg:p-5 shadow-lg shadow-brand-blue/20 text-white relative overflow-hidden">
        <div className="absolute -right-4 -top-4 w-16 h-16 bg-white/10 rounded-full blur-xl"></div>
        <p className="text-[11px] md:text-xs font-semibold text-blue-100 uppercase tracking-wider mb-1">Total Amount</p>
        <p className="text-2xl md:text-3xl font-black">₹{totalAmount.toLocaleString()}</p>
        <p className="text-[10px] md:text-xs text-blue-200 mt-1">To be billed</p>
      </div>
      
      <div className="bg-brand-green rounded-2xl p-4 lg:p-5 shadow-lg shadow-brand-green/20 text-white relative overflow-hidden">
        <div className="absolute -right-4 -top-4 w-16 h-16 bg-white/10 rounded-full blur-xl"></div>
        <div className="flex justify-between items-start mb-1">
          <p className="text-[11px] md:text-xs font-semibold text-green-100 uppercase tracking-wider">Total Profit</p>
          <span className="bg-white/20 px-1.5 py-0.5 rounded text-[8px] font-bold tracking-wider">INTERNAL</span>
        </div>
        <p className="text-2xl md:text-3xl font-black">₹{totalProfit.toLocaleString()}</p>
        <p className="text-[10px] md:text-xs text-green-100 mt-1">Estimated earning</p>
      </div>
    </div>
  );
}
