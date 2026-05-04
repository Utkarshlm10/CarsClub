import { FileText, PieChart, TrendingUp, Users } from "lucide-react";

export default function BottomNav({ activeTab, setActiveTab }) {
  const tabs = [
    { id: "billing", label: "Billing", icon: FileText },
    { id: "summary", label: "Summary", icon: PieChart },
    { id: "profit", label: "Profit", icon: TrendingUp },
    { id: "customers", label: "Customers", icon: Users },
  ];

  return (
    <div className="bg-white border-t lg:border-t-0 lg:border-b border-gray-200 fixed bottom-0 lg:static w-full flex justify-around lg:justify-start lg:gap-8 items-center pb-safe pt-2 lg:pt-0 px-2 lg:px-8 pb-2 lg:pb-0 z-10 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.02)] lg:shadow-none">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex flex-col lg:flex-row items-center justify-center w-16 lg:w-auto py-1 lg:py-4 gap-1 lg:gap-2 transition-colors lg:border-b-2 lg:mb-[-1px] ${
              isActive 
                ? "text-brand-blue lg:border-brand-blue" 
                : "text-gray-400 hover:text-gray-600 lg:border-transparent lg:hover:border-gray-300"
            }`}
          >
            <div className={`lg:hidden ${isActive ? "bg-brand-blue-light p-1.5 rounded-xl" : "p-1.5"}`}>
              <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
            </div>
            <div className="hidden lg:block">
              <Icon size={18} strokeWidth={isActive ? 2.5 : 2} />
            </div>
            <span className={`text-[10px] lg:text-sm font-medium ${isActive ? "text-brand-blue" : ""}`}>
              {tab.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
