import { Pencil, Trash2, Plus } from "lucide-react";

export default function BillingItemsCard({ items, onEditItem, onDeleteItem, onAddItem, isLocked }) {
  return (
    <div className="bg-white rounded-2xl p-5 mb-4 lg:mb-6 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.05)] border border-gray-50">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-sm md:text-base font-bold text-gray-800 flex items-center gap-2">
          Billing Items
          <span className="bg-brand-blue-light text-brand-blue text-[10px] md:text-xs py-0.5 px-2 rounded-full ml-2">
            {items.length} items
          </span>
        </h2>
        
        {/* Desktop Add Button (hidden on mobile) */}
        {!isLocked && (
          <button 
            onClick={onAddItem}
            className="hidden md:flex py-2 px-4 bg-brand-blue-light text-brand-blue rounded-xl font-semibold text-sm items-center justify-center gap-2 hover:bg-brand-blue/20 transition-colors"
          >
            <Plus size={16} />
            Add Item
          </button>
        )}
      </div>
      
      {/* Desktop Header Row */}
      <div className="hidden md:grid grid-cols-12 gap-4 pb-2 border-b border-gray-100 mb-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
        <div className="col-span-5 lg:col-span-6">Description</div>
        <div className="col-span-2 text-right">Amount</div>
        <div className="col-span-3 lg:col-span-2 text-right">Profit</div>
        {!isLocked && <div className="col-span-2 text-right">Actions</div>}
      </div>

      <div className="space-y-3 md:space-y-2">
        {items.map((item) => (
          <div key={item.id} className="p-3 md:p-2 md:px-0 border border-gray-100 md:border-none md:border-b md:last:border-none rounded-xl md:rounded-none bg-white md:hover:bg-gray-50 transition-colors group flex flex-col md:grid md:grid-cols-12 md:gap-4 md:items-center">
            
            {/* Mobile Top / Desktop Description */}
            <div className="flex justify-between items-start md:col-span-5 lg:col-span-6 gap-2">
              <div className="flex-1 md:pl-2">
                <h3 className="text-sm md:text-base font-semibold text-gray-900 leading-tight">{item.description}</h3>
                {item.note && (
                  <p className="text-[11px] md:text-sm text-gray-500 mt-0.5">{item.note}</p>
                )}
              </div>
              {/* Mobile Right */}
              <div className="text-right md:hidden">
                <div className="text-sm font-bold text-brand-blue">₹{Number(item.amount).toLocaleString()}</div>
                <div className="text-[10px] font-semibold text-brand-green mt-0.5 flex items-center justify-end gap-1">
                  <span className="bg-brand-green-light px-1 py-0.5 rounded text-[8px] uppercase tracking-wider">Internal</span>
                  ₹{Number(item.profit).toLocaleString()}
                </div>
              </div>
            </div>

            {/* Desktop Amount */}
            <div className="hidden md:block col-span-2 text-right">
              <div className="text-base font-bold text-brand-blue">₹{Number(item.amount).toLocaleString()}</div>
            </div>

            {/* Desktop Profit */}
            <div className="hidden md:block col-span-3 lg:col-span-2 text-right">
              <div className="flex flex-col items-end">
                <div className="text-sm font-semibold text-brand-green">₹{Number(item.profit).toLocaleString()}</div>
                <span className="bg-brand-green-light text-brand-green px-1 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider mt-0.5">Internal</span>
              </div>
            </div>
            
            {/* Actions */}
            {!isLocked && (
              <div className="flex items-center justify-end gap-2 mt-3 pt-2 border-t border-gray-50 md:mt-0 md:pt-0 md:border-none md:col-span-2 md:pr-2">
                <button 
                  onClick={() => onEditItem(item)}
                  className="text-gray-400 hover:text-brand-blue p-1.5 md:p-2 rounded-lg hover:bg-brand-blue-light transition-colors"
                  title="Edit Item"
                >
                  <Pencil size={16} />
                </button>
                <button 
                  onClick={() => onDeleteItem(item.id)}
                  className="text-gray-400 hover:text-red-500 p-1.5 md:p-2 rounded-lg hover:bg-red-50 transition-colors"
                  title="Delete Item"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            )}
          </div>
        ))}

        {/* Mobile Add Button */}
        {!isLocked && (
          <button 
            onClick={onAddItem}
            className="md:hidden w-full mt-2 py-3 border-2 border-dashed border-brand-blue/30 rounded-xl text-brand-blue font-semibold text-sm flex items-center justify-center gap-2 hover:bg-brand-blue-light/50 hover:border-brand-blue/50 transition-colors"
          >
            <Plus size={16} />
            Add Item
          </button>
        )}
      </div>
    </div>
  );
}
