import { useState } from "react";
import { X } from "lucide-react";

const getInitialFormData = (item) => ({
  description: item?.description || "",
  note: item?.note || "",
  amount: item?.amount || "",
  profit: item?.profit || ""
});

export default function ItemFormModal({ item, onSave, onCancel }) {
  const [formData, setFormData] = useState(() => getInitialFormData(item));
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error when typing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handleSave = () => {
    const newErrors = {};
    if (!formData.description.trim()) newErrors.description = "Description is required";
    if (formData.amount === "" || isNaN(formData.amount)) newErrors.amount = "Valid amount is required";
    if (formData.profit !== "" && isNaN(formData.profit)) newErrors.profit = "Profit must be a number";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onSave({
      id: item?.id || Date.now().toString(),
      description: formData.description,
      note: formData.note,
      amount: Number(formData.amount),
      profit: formData.profit !== "" ? Number(formData.profit) : 0
    });
  };

  return (
    <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-0 sm:p-4 pb-safe">
      <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom-10 sm:slide-in-from-bottom-0 sm:zoom-in-95 duration-200">
        <div className="flex justify-between items-center p-5 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">{item ? "Edit Item" : "Add Item"}</h2>
          <button onClick={onCancel} className="text-gray-400 hover:text-gray-700 bg-gray-50 rounded-full p-2 transition-colors">
            <X size={20} />
          </button>
        </div>
        
        <div className="p-5 space-y-4">
          <div>
            <label className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-1">
              Description *
            </label>
            <input
              type="text"
              name="description"
              value={formData.description}
              onChange={handleChange}
              className={`w-full bg-gray-50 border ${errors.description ? 'border-red-400' : 'border-gray-200'} rounded-xl px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue transition-all`}
              placeholder="e.g. Engine Oil Change"
            />
            {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-1">
              Note (Optional)
            </label>
            <input
              type="text"
              name="note"
              value={formData.note}
              onChange={handleChange}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue transition-all"
              placeholder="e.g. Fully Synthetic"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-semibold text-brand-blue uppercase tracking-wider mb-1">
                Amount (₹) *
              </label>
              <input
                type="number"
                name="amount"
                value={formData.amount}
                onChange={handleChange}
                className={`w-full bg-brand-blue-light/30 border ${errors.amount ? 'border-red-400' : 'border-brand-blue/20'} rounded-xl px-3 py-2 text-sm text-brand-blue font-bold focus:outline-none focus:ring-2 focus:ring-brand-blue/30 focus:border-brand-blue transition-all`}
                placeholder="0"
              />
              {errors.amount && <p className="text-red-500 text-xs mt-1">{errors.amount}</p>}
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-brand-green uppercase tracking-wider mb-1 flex items-center justify-between">
                <span>Profit (₹)</span>
                <span className="bg-brand-green-light px-1 py-0.5 rounded text-[8px]">INTERNAL</span>
              </label>
              <input
                type="number"
                name="profit"
                value={formData.profit}
                onChange={handleChange}
                className={`w-full bg-brand-green-light/30 border ${errors.profit ? 'border-red-400' : 'border-brand-green/20'} rounded-xl px-3 py-2 text-sm text-brand-green font-bold focus:outline-none focus:ring-2 focus:ring-brand-green/30 focus:border-brand-green transition-all`}
                placeholder="0"
              />
              {errors.profit && <p className="text-red-500 text-xs mt-1">{errors.profit}</p>}
            </div>
          </div>
        </div>

        <div className="p-5 border-t border-gray-100 flex gap-3 bg-gray-50/50">
          <button 
            onClick={onCancel}
            className="flex-1 py-3 px-4 bg-white border border-gray-200 text-gray-700 rounded-xl text-sm font-bold hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={handleSave}
            className="flex-1 py-3 px-4 bg-brand-blue text-white rounded-xl text-sm font-bold shadow-md shadow-brand-blue/20 hover:bg-blue-700 transition-colors"
          >
            Save Item
          </button>
        </div>
      </div>
    </div>
  );
}
