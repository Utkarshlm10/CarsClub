export default function CustomerInformationCard({ customerInfo, setCustomerInfo, isLocked }) {
  const handleChange = (e) => {
    const { name, value } = e.target;
    setCustomerInfo((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <div className="bg-white rounded-2xl p-5 mb-4 lg:mb-6 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.05)] border border-gray-50">
      <h2 className="text-sm md:text-base font-bold text-gray-800 mb-4 flex items-center gap-2">
        Customer Information
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div>
          <label className="block text-[11px] md:text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
            Customer Name
          </label>
          <input
            type="text"
            name="name"
            value={customerInfo.name}
            onChange={handleChange}
            disabled={isLocked}
            className={`w-full border rounded-xl px-3 py-2 text-sm text-gray-900 transition-all ${isLocked ? 'bg-gray-100 border-gray-100 opacity-80 cursor-not-allowed' : 'bg-gray-50 border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue'}`}
            placeholder="Enter customer name"
          />
        </div>
        
        <div>
          <label className="block text-[11px] md:text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
            Phone Number
          </label>
          <input
            type="tel"
            name="phone"
            value={customerInfo.phone}
            onChange={handleChange}
            disabled={isLocked}
            className={`w-full border rounded-xl px-3 py-2 text-sm text-gray-900 transition-all ${isLocked ? 'bg-gray-100 border-gray-100 opacity-80 cursor-not-allowed' : 'bg-gray-50 border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue'}`}
            placeholder="Enter phone number"
          />
        </div>
        
        <div>
          <label className="block text-[11px] md:text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
            Vehicle Name
          </label>
          <input
            type="text"
            name="vehicleName"
            value={customerInfo.vehicleName}
            onChange={handleChange}
            disabled={isLocked}
            className={`w-full border rounded-xl px-3 py-2 text-sm text-gray-900 transition-all ${isLocked ? 'bg-gray-100 border-gray-100 opacity-80 cursor-not-allowed' : 'bg-gray-50 border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue'}`}
            placeholder="e.g. Hyundai Creta"
          />
        </div>
        
        <div>
          <label className="block text-[11px] md:text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
            Vehicle Number
          </label>
          <input
            type="text"
            name="vehicleNumber"
            value={customerInfo.vehicleNumber}
            onChange={handleChange}
            disabled={isLocked}
            className={`w-full border rounded-xl px-3 py-2 text-sm text-gray-900 uppercase transition-all ${isLocked ? 'bg-gray-100 border-gray-100 opacity-80 cursor-not-allowed' : 'bg-gray-50 border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue'}`}
            placeholder="e.g. MH 12 AB 1234"
          />
        </div>

        <div>
          <label className="block text-[11px] md:text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
            Date
          </label>
          <input
            type="date"
            name="date"
            value={customerInfo.date}
            onChange={handleChange}
            disabled={isLocked}
            className={`w-full border rounded-xl px-3 py-2 text-sm text-gray-900 transition-all ${isLocked ? 'bg-gray-100 border-gray-100 opacity-80 cursor-not-allowed' : 'bg-gray-50 border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue'}`}
          />
        </div>
      </div>
    </div>
  );
}
