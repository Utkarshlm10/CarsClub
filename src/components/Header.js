import { LogOut } from "lucide-react";
import Image from "next/image";

export default function Header({ isAuthenticated, onLogout }) {
  return (
    <header className="bg-white px-4 md:px-8 py-3 flex items-center justify-between border-b border-gray-100 sticky top-0 z-20 shadow-sm w-full h-[60px] md:h-[70px]">
      {/* Left spacer for perfect centering */}
      <div className="w-[40px] md:w-[50px] shrink-0"></div>

      {/* Center Logo */}
      <div className="flex-1 flex justify-center items-center">
        <div className="relative w-[130px] sm:w-[160px] h-[36px] sm:h-[44px]">
          <Image
            src="/branding/cars-club-logo.png"
            alt="Cars Club"
            fill
            className="object-contain"
            priority
          />
        </div>
      </div>
      
      {/* Right Actions */}
      <div className="w-[40px] md:w-[50px] shrink-0 flex justify-end">
        {isAuthenticated && (
          <button 
            onClick={onLogout}
            className="text-gray-400 hover:text-red-500 p-2 rounded-lg hover:bg-red-50 transition-colors flex items-center justify-center border border-gray-100 bg-gray-50 shadow-sm"
            title="Logout"
          >
            <LogOut size={18} />
          </button>
        )}
      </div>
    </header>
  );
}
