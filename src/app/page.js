"use client";

import { useState, useEffect } from "react";
import { Wrench, Lock, User, Eye, EyeOff, ShieldCheck, FileText, TrendingUp, Users, HelpCircle, Settings } from "lucide-react";
import Image from "next/image";
import Header from "@/components/Header";
import BottomNav from "@/components/BottomNav";
import CustomerInformationCard from "@/components/CustomerInformationCard";
import BillingItemsCard from "@/components/BillingItemsCard";
import ItemFormModal from "@/components/ItemFormModal";
import TotalsSection from "@/components/TotalsSection";
import CustomerBillModal from "@/components/CustomerBillModal";
import ProfitBillModal from "@/components/ProfitBillModal";
import SettingsModal from "@/components/SettingsModal";
import CustomerDetailModal from "@/components/CustomerDetailModal";
import ProfitHistoryTab from "@/components/ProfitHistoryTab";
import CustomerHistoryTab from "@/components/CustomerHistoryTab";
import { saveBill, deleteCustomerBills, getBills, clearBills, STORAGE_KEY } from "@/lib/billStorage";
import { SETTINGS_KEY, getSettings, saveSettings, resetSettings, DEFAULT_SETTINGS } from "@/lib/settingsStorage";
import { generateNextBillNumber } from "@/lib/billNumber";
import { getLocalDateString } from "@/lib/dateUtils";

const getCustomerKey = (bill) => {
  return (
    bill.phone?.trim() ||
    bill.vehicleNumber?.trim() ||
    `${bill.customerName || "Unknown"}-${bill.vehicleName || ""}` ||
    bill.id
  );
};

export default function Home() {
  const [localAppLoggedIn, setLocalAppLoggedIn] = useState(false);
  const [loginForm, setLoginForm] = useState({ userId: "", password: "" });
  const [loginError, setLoginError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [activeTab, setActiveTab] = useState("billing");

  const [customerInfo, setCustomerInfo] = useState({
    name: "",
    phone: "",
    vehicleName: "",
    vehicleNumber: "",
    date: getLocalDateString()
  });

  const [items, setItems] = useState([]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const [isCustomerBillOpen, setIsCustomerBillOpen] = useState(false);
  const [isProfitBillOpen, setIsProfitBillOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settings, setSettings] = useState(() => getSettings());

  const [savedBills, setSavedBills] = useState([]);
  const [currentSavedBill, setCurrentSavedBill] = useState(null);
  const [isEditingSavedBill, setIsEditingSavedBill] = useState(false);
  const [validationError, setValidationError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isOffline, setIsOffline] = useState(() =>
    typeof navigator !== "undefined" ? !navigator.onLine : false
  );
  const [deferredPrompt, setDeferredPrompt] = useState(null);

  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerToDelete, setCustomerToDelete] = useState(null);
  const [viewingHistoryBill, setViewingHistoryBill] = useState(null);
  const [syncMessage, setSyncMessage] = useState(null);

  const runAutoSync = async (actionPromise) => {
    try {
      const { isSupabaseConfigured } = await import("@/lib/cloudStorage");
      const { configured, loggedIn } = await isSupabaseConfigured();
      if (!configured || !loggedIn) return;

      const result = await actionPromise();
      if (!result?.ok) {
        setSyncMessage({ text: "Saved locally. Cloud sync failed.", type: "error" });
      } else {
        setSyncMessage({ text: "Synced to cloud", type: "success" });
      }
      setTimeout(() => setSyncMessage(null), 3000);
    } catch (err) {
      setSyncMessage({ text: "Saved locally. Cloud sync failed.", type: "error" });
      setTimeout(() => setSyncMessage(null), 3000);
    }
  };

  const isLocked = currentSavedBill !== null && !isEditingSavedBill;

  useEffect(() => {
    if (activeTab !== "billing") {
      import("@/lib/billStorage").then((module) => {
        setSavedBills(module.getBills());
      });
    }
  }, [activeTab]);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, []);

  const totalAmount = items.reduce((sum, item) => sum + Number(item.amount), 0);
  const totalProfit = items.reduce((sum, item) => sum + Number(item.profit), 0);

  const handleSaveBill = async () => {
    if (!customerInfo.name.trim()) {
      setValidationError("Customer name is required.");
      return;
    }
    if (items.length === 0) {
      setValidationError("At least one billing item is required.");
      return;
    }
    for (const item of items) {
      if (!item.description.trim()) {
        setValidationError("All items must have a description.");
        return;
      }
      if (isNaN(Number(item.amount))) {
        setValidationError("All items must have a valid numeric amount.");
        return;
      }
    }

    setValidationError("");

    const { getBills } = await import("@/lib/billStorage");
    const existingBills = getBills();

    let nextBillNumber;
    let billId = undefined;
    let createdDate = undefined;

    if (isEditingSavedBill && currentSavedBill) {
      nextBillNumber = currentSavedBill.billNumber;
      billId = currentSavedBill.id;
      createdDate = currentSavedBill.createdAt;
    } else {
      nextBillNumber = generateNextBillNumber(existingBills, settings?.billPrefix || "CC");
    }

    const billToSave = {
      id: billId,
      billNumber: nextBillNumber,
      date: customerInfo.date,
      createdAt: createdDate,
      customerName: customerInfo.name,
      phone: customerInfo.phone,
      vehicleName: customerInfo.vehicleName,
      vehicleNumber: customerInfo.vehicleNumber,
      items,
      totalAmount,
      totalProfit
    };

    const savedSnapshot = saveBill(billToSave);
    setCurrentSavedBill(savedSnapshot);
    setIsEditingSavedBill(false);
    setSavedBills(getBills());

    if (billId) {
      setSuccessMessage("Bill updated successfully");
      setTimeout(() => setSuccessMessage(""), 3000);
    }

    runAutoSync(async () => {
      const { saveBillToCloud } = await import("@/lib/cloudStorage");
      return saveBillToCloud(savedSnapshot);
    });
  };

  const handleCreateNewBill = () => {
    setCustomerInfo({
      name: "",
      phone: "",
      vehicleName: "",
      vehicleNumber: "",
      date: getLocalDateString()
    });
    setItems([]);
    setCurrentSavedBill(null);
    setIsEditingSavedBill(false);
    setValidationError("");
    setSuccessMessage("");
  };

  const handleEditSavedBill = () => {
    if (confirm("Editing this saved bill will update the saved record and regenerate PDFs with the same bill number. Continue?")) {
      setIsEditingSavedBill(true);
    }
  };
  const handleLogin = (e) => {
    e.preventDefault();
    if (!loginForm.userId.trim() || !loginForm.password.trim()) {
      setLoginError("User ID and Password are required.");
      return;
    }

    const localSettings = getSettings();
    const validUserId = localSettings.userId || DEFAULT_SETTINGS.userId;
    const validPassword = localSettings.password || DEFAULT_SETTINGS.password;

    if (loginForm.userId.trim() !== validUserId || loginForm.password !== validPassword) {
      setLoginError("Invalid User ID or Password");
      return;
    }

    setLoginError("");
    setLocalAppLoggedIn(true);
    setSettings(localSettings);
    handleCreateNewBill();
  };

  const handleLogout = () => {
    setLocalAppLoggedIn(false);
    setLoginForm({ userId: "", password: "" });
    handleCreateNewBill();
  };

  const handleSaveSettings = (newSettings) => {
    saveSettings(newSettings);
    setSettings(getSettings());
    setIsSettingsOpen(false);

    runAutoSync(async () => {
      const { syncSettingsToCloud } = await import("@/lib/cloudStorage");
      return syncSettingsToCloud(newSettings);
    });
  };

  const handleResetSettings = () => {
    const defaultSettings = resetSettings();
    setSettings(defaultSettings);
    setIsSettingsOpen(false);
  };

  const handleInstallApp = () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then((choiceResult) => {
        if (choiceResult.outcome === "accepted") {
          setDeferredPrompt(null);
        }
      });
    }
  };

  /* ── Backup helpers ──────────────────────────────────────────────────── */

  const handleExportBackup = () => {
    const bills = getBills();
    const exportedSettings = getSettings();
    const backup = {
      app: "Cars Club",
      version: 1,
      exportedAt: new Date().toISOString(),
      settings: exportedSettings,
      bills,
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const dateStr = getLocalDateString(); // YYYY-MM-DD
    a.href = url;
    a.download = `cars-club-backup-${dateStr}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = async (parsed) => {
    try {
      if (!Array.isArray(parsed?.bills)) {
        return { ok: false, message: "Invalid backup: no bills array found." };
      }
      // Save bills
      localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed.bills));
      // Save settings if present
      if (parsed.settings && typeof parsed.settings === "object") {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(parsed.settings));
        // Also update React state
        setSettings({ ...DEFAULT_SETTINGS, ...parsed.settings });
      }
      // Refresh bills in state
      setSavedBills(parsed.bills);
      return { ok: true, message: "Backup imported successfully." };
    } catch (err) {
      return { ok: false, message: "Import failed: " + (err?.message || "Unknown error.") };
    }
  };

  const handleClearLocalData = async () => {
    const billNumbersToDelete = savedBills.map((b) => b.billNumber).filter(Boolean);
    // Clear bills
    clearBills();
    // Reset settings to default
    resetSettings();
    // Update React state
    setSavedBills([]);
    setSettings(DEFAULT_SETTINGS);

    if (billNumbersToDelete.length > 0) {
      runAutoSync(async () => {
        const { deleteBillsFromCloudByBillNumbers } = await import("@/lib/cloudStorage");
        return deleteBillsFromCloudByBillNumbers(billNumbersToDelete);
      });
    }
  };

  const handleAddItem = () => {
    setEditingItem(null);
    setIsModalOpen(true);
  };

  const handleEditItem = (item) => {
    setEditingItem(item);
    setIsModalOpen(true);
  };

  const handleDeleteItem = (id) => {
    if (confirm("Are you sure you want to delete this item?")) {
      setItems(items.filter((item) => item.id !== id));
    }
  };

  const handleSaveItem = (savedItem) => {
    if (editingItem) {
      setItems(items.map((item) => (item.id === savedItem.id ? savedItem : item)));
    } else {
      setItems([...items, savedItem]);
    }
    setIsModalOpen(false);
  };

  if (!localAppLoggedIn) {
    return (
      <main className="h-[100dvh] w-full overflow-hidden font-sans flex flex-col relative">

        {/* ── Background: generated clean automotive image (no logo conflict) ── */}
        <div className="absolute inset-0 bg-[#f0f4f9]" />
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/branding/login-bg-clean.png')", opacity: 0.7 }}
        />
        {/* Subtle left-fade so left hero text reads cleanly */}
        <div className="absolute inset-0 bg-gradient-to-r from-white/60 via-white/20 to-transparent" />

        {/* ── Content ──────────────────────────────────────────────────────────── */}
        <div className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-10 xl:px-16 overflow-hidden">
          <div className="w-full max-w-[1080px] grid grid-cols-1 lg:grid-cols-[1fr_400px] xl:grid-cols-[1fr_420px] gap-8 lg:gap-8 xl:gap-12 items-center">

            {/* ── LEFT HERO (Desktop only) ──────────────────────────────────────── */}
            <div className="hidden lg:flex flex-col justify-center">

              {/* Headline */}
              <h1 className="text-[36px] xl:text-[44px] font-black text-gray-900 tracking-tight leading-[1.15] mb-4">
                Power your garage.<br />
                <span className="text-brand-blue">Drive your growth.</span>
              </h1>

              {/* Description */}
              <p className="text-[15px] xl:text-base text-gray-600 mb-10 max-w-sm font-medium leading-relaxed">
                Cars Club helps you manage billing, profits, and customer history seamlessly from any device.
              </p>

              {/* Feature items — icon-column layout */}
              <div className="flex items-start gap-10">
                <div className="flex flex-col items-center gap-2">
                  <div className="w-[56px] h-[56px] bg-white rounded-2xl shadow-sm border border-gray-100 flex items-center justify-center text-brand-blue">
                    <FileText size={22} strokeWidth={1.75} />
                  </div>
                  <span className="text-[13px] xl:text-[14px] font-extrabold text-gray-800">Smart Billing</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="w-[56px] h-[56px] bg-white rounded-2xl shadow-sm border border-gray-100 flex items-center justify-center text-brand-blue">
                    <TrendingUp size={22} strokeWidth={1.75} />
                  </div>
                  <span className="text-[13px] xl:text-[14px] font-extrabold text-gray-800">Profit Insights</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="w-[56px] h-[56px] bg-white rounded-2xl shadow-sm border border-gray-100 flex items-center justify-center text-brand-blue">
                    <Users size={22} strokeWidth={1.75} />
                  </div>
                  <span className="text-[13px] xl:text-[14px] font-extrabold text-gray-800">Customer History</span>
                </div>
              </div>
            </div>

            {/* ── RIGHT: LOGIN CARD ─────────────────────────────────────────────── */}
            <div className="flex flex-col items-center w-full -mt-6 sm:-mt-8 lg:mt-0">
              <div className="w-full max-w-[400px] lg:max-w-none bg-white rounded-3xl px-7 py-8 sm:px-8 sm:py-9 shadow-[0_20px_60px_rgb(0,0,0,0.11)] border border-gray-100/80">

                {/* Logo inside card — wide logo, needs wide container + centered */}
                <div className="flex justify-center mb-5">
                  <div className="relative w-[220px] sm:w-[240px] h-[68px] sm:h-[75px]">
                    <Image
                      src="/branding/cars-club-logo.png"
                      alt="Cars Club logo"
                      fill
                      className="object-contain object-center"
                      priority
                    />
                  </div>
                </div>

                {/* Heading */}
                <div className="flex flex-col items-center mb-6">
                  <h2 className="text-[21px] sm:text-[23px] font-black text-gray-900 tracking-tight text-center">Welcome to Cars Club</h2>
                  <p className="text-[13px] sm:text-[14px] text-brand-blue font-semibold text-center mt-1">Garage Billing &amp; Profit Manager</p>
                  <div className="h-[3px] w-10 bg-brand-blue rounded-full mt-3 mb-3"></div>
                  <p className="text-[12px] sm:text-[13px] text-gray-500 text-center leading-snug max-w-[240px]">
                    Manage bills, profits, and customer<br />history from any device.
                  </p>
                </div>

                {/* Form */}
                <form onSubmit={handleLogin} className="space-y-3">
                  {/* User ID */}
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                      <User size={16} strokeWidth={2} />
                    </div>
                    <input
                      type="text"
                      value={loginForm.userId}
                      onChange={(e) => setLoginForm({ ...loginForm, userId: e.target.value })}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-[14px] font-medium text-gray-900 placeholder:text-gray-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-blue/10 focus:border-brand-blue transition-all"
                      placeholder="User ID"
                    />
                  </div>

                  {/* Password */}
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                      <Lock size={16} strokeWidth={2} />
                    </div>
                    <input
                      type={showPassword ? "text" : "password"}
                      value={loginForm.password}
                      onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-10 pr-11 py-3 text-[14px] font-medium text-gray-900 placeholder:text-gray-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-blue/10 focus:border-brand-blue transition-all"
                      placeholder="Password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none transition-colors"
                    >
                      {showPassword ? <EyeOff size={16} strokeWidth={2} /> : <Eye size={16} strokeWidth={2} />}
                    </button>
                  </div>

                  {/* Error */}
                  {loginError && (
                    <div className="bg-red-50 text-red-600 text-[12px] font-bold px-3 py-2 rounded-xl border border-red-100 flex items-center gap-2">
                      <span>⚠️</span> {loginError}
                    </div>
                  )}

                  {/* Login button */}
                  <button
                    type="submit"
                    className="w-full bg-brand-blue text-white rounded-xl py-3 text-[15px] font-black tracking-wide shadow-[0_6px_18px_rgb(59,130,246,0.30)] hover:bg-blue-700 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgb(59,130,246,0.35)] active:translate-y-0 transition-all"
                  >
                    Login
                  </button>
                </form>

                {/* Divider */}
                <div className="flex items-center gap-3 my-4">
                  <div className="flex-1 h-px bg-gray-200"></div>
                  <span className="text-[11px] text-gray-400 font-medium whitespace-nowrap">or continue with</span>
                  <div className="flex-1 h-px bg-gray-200"></div>
                </div>

                {/* Secure Access */}
                <div className="flex flex-col items-center gap-1.5">
                  <div className="w-10 h-10 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center text-brand-blue">
                    <ShieldCheck size={20} strokeWidth={1.75} />
                  </div>
                  <span className="text-[12px] font-bold text-gray-700">Secure Access</span>
                </div>

                {/* Forgot password */}
                <div className="mt-4 flex justify-center">
                  <a href="#" className="flex items-center gap-1.5 text-[12px] sm:text-[13px] font-semibold text-brand-blue hover:text-blue-700 transition-colors">
                    <HelpCircle size={14} strokeWidth={2} />
                    Forgot your password?
                  </a>
                </div>
              </div>
            </div>{/* /right column */}

          </div>{/* /grid */}
        </div>{/* /content */}

      </main>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-gray-50/50 relative overflow-hidden">
      <Header
        isAuthenticated={localAppLoggedIn}
        onLogout={handleLogout}
        settings={settings}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      {isOffline && (
        <div className="bg-orange-100 text-orange-800 text-[11px] sm:text-xs text-center py-2 px-4 font-medium flex items-center justify-center gap-2 relative z-10 shrink-0 border-b border-orange-200">
          <span className="text-sm">⚠️</span> You are offline. Cars Club will continue working for saved local data, but some features may be limited.
        </div>
      )}

      {/* 
        BottomNav becomes a Top Tab Bar on large screens. 
        It is rendered here but fixed to bottom on mobile. 
      */}
      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="flex-1 overflow-y-auto w-full max-w-7xl mx-auto pb-28 lg:pb-12 px-4 md:px-8 py-6">
        {activeTab === "billing" ? (
          <div className="animate-in fade-in duration-300 flex flex-col min-h-full">
            <h2 className="text-[24px] sm:text-[28px] font-black text-gray-900 mb-6 tracking-tight">Billing</h2>
            {/* Desktop Two-Column Layout */}
            <div className="lg:grid lg:grid-cols-12 lg:gap-8 lg:items-start">

              {/* Left Column (Main Content) */}
              <div className="lg:col-span-8">
                <CustomerInformationCard
                  customerInfo={customerInfo}
                  setCustomerInfo={setCustomerInfo}
                  isLocked={isLocked}
                />

                <BillingItemsCard
                  items={items}
                  onEditItem={handleEditItem}
                  onDeleteItem={handleDeleteItem}
                  onAddItem={handleAddItem}
                  isLocked={isLocked}
                />

                <div className="my-6 border-t border-dashed border-gray-200 lg:hidden"></div>
              </div>

              {/* Right Column (Sidebar/Summary) */}
              <div className="lg:col-span-4 lg:sticky lg:top-8">
                <TotalsSection
                  totalAmount={totalAmount}
                  totalProfit={totalProfit}
                />

                {successMessage && (
                  <div className="bg-green-50 text-brand-green p-4 rounded-xl mb-6 mt-4 lg:mt-6 text-sm font-medium border border-brand-green/20">
                    {successMessage}
                  </div>
                )}

                {validationError && (
                  <div className="bg-red-50 text-red-500 p-4 rounded-xl mb-6 mt-4 lg:mt-6 text-sm font-medium border border-red-100">
                    {validationError}
                  </div>
                )}

                {!isLocked ? (
                  <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm text-center mt-4 lg:mt-6">
                    <h3 className="text-lg font-bold text-gray-900 mb-2">
                      {isEditingSavedBill ? "Update Saved Bill?" : "Ready to Save?"}
                    </h3>
                    <p className="text-sm text-gray-500 mb-6">
                      {isEditingSavedBill ? "Update this bill and keep the same bill number." : "Save the bill before generating PDFs."}
                    </p>
                    <button
                      onClick={handleSaveBill}
                      className="w-full bg-brand-blue text-white rounded-xl py-4 font-bold shadow-lg shadow-brand-blue/20 hover:bg-blue-700 transition-all hover:-translate-y-0.5 active:translate-y-0"
                    >
                      {isEditingSavedBill ? "Update Saved Bill" : "Save Bill"}
                    </button>
                    {isEditingSavedBill && (
                      <button
                        onClick={() => setIsEditingSavedBill(false)}
                        className="w-full bg-white text-gray-700 border border-gray-200 rounded-xl py-3 text-sm font-bold hover:bg-gray-50 transition-colors mt-3"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="bg-white p-6 rounded-2xl border border-brand-green/30 shadow-sm mt-4 lg:mt-6">
                    <div className="flex items-center justify-center gap-2 text-brand-green mb-4">
                      <div className="w-8 h-8 bg-brand-green-light rounded-full flex items-center justify-center">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <h3 className="text-lg font-bold">Bill saved successfully</h3>
                    </div>

                    <div className="bg-gray-50 p-4 rounded-xl mb-6 text-center">
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Bill No</p>
                      <p className="text-xl font-black text-gray-900">{currentSavedBill.billNumber}</p>
                      <div className="flex justify-center gap-6 mt-4">
                        <div>
                          <p className="text-[10px] font-bold text-gray-400 uppercase">Total</p>
                          <p className="text-sm font-bold text-gray-900">₹{currentSavedBill.totalAmount.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-gray-400 uppercase flex items-center justify-center gap-1"><Lock size={10} /> Profit</p>
                          <p className="text-sm font-bold text-brand-green">₹{currentSavedBill.totalProfit.toLocaleString()}</p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <button
                        onClick={() => setIsCustomerBillOpen(true)}
                        className="w-full bg-brand-blue text-white rounded-xl py-3 text-sm font-bold shadow-md shadow-brand-blue/20 hover:bg-blue-700 transition-colors"
                      >
                        Preview Customer Bill
                      </button>
                      <button
                        onClick={() => setIsProfitBillOpen(true)}
                        className="w-full bg-brand-green text-white rounded-xl py-3 text-sm font-bold shadow-md shadow-brand-green/20 hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
                      >
                        <Lock size={14} /> Preview Profit Bill
                      </button>
                      <button
                        onClick={handleEditSavedBill}
                        className="w-full bg-orange-100 text-orange-700 border border-orange-200 rounded-xl py-3 text-sm font-bold hover:bg-orange-200 transition-colors mt-4"
                      >
                        Edit Saved Bill
                      </button>
                      <button
                        onClick={handleCreateNewBill}
                        className="w-full bg-white text-gray-700 border border-gray-200 rounded-xl py-3 text-sm font-bold hover:bg-gray-50 transition-colors mt-2"
                      >
                        Create New Bill
                      </button>
                    </div>
                  </div>
                )}

                {/* Desktop internal note */}
                <div className="hidden lg:flex text-center mt-6 p-4 bg-gray-100 rounded-xl">
                  <p className="text-[11px] md:text-xs text-gray-500 flex items-center justify-center gap-1.5 font-medium mx-auto">
                    <Lock size={14} />
                    For internal use only. Keep this for business tracking.
                  </p>
                </div>
              </div>

            </div>
          </div>
        ) : activeTab === "summary" ? (
          <div className="animate-in fade-in duration-300">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-[24px] sm:text-[28px] font-black text-gray-900 tracking-tight">Business Summary</h2>
              <button
                onClick={() => setIsSettingsOpen(true)}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-xl text-sm font-bold hover:bg-gray-50 transition-colors shadow-sm"
              >
                <Settings size={16} />
                <span className="hidden sm:inline">Settings</span>
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Today&apos;s Sales</p>
                <p className="text-2xl font-black text-gray-900">
                  ₹{savedBills
                    .filter(b => b.date === getLocalDateString())
                    .reduce((sum, b) => sum + b.totalAmount, 0)
                    .toLocaleString()}
                </p>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Today&apos;s Profit</p>
                <p className="text-2xl font-black text-brand-green">
                  ₹{savedBills
                    .filter(b => b.date === getLocalDateString())
                    .reduce((sum, b) => sum + b.totalProfit, 0)
                    .toLocaleString()}
                </p>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Total Bills</p>
                <p className="text-2xl font-black text-gray-900">{savedBills.length}</p>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Total Customers</p>
                <p className="text-2xl font-black text-gray-900">{new Set(savedBills.map(getCustomerKey)).size}</p>
              </div>
              <div className="bg-brand-green text-white p-6 rounded-2xl shadow-lg sm:col-span-2 lg:col-span-4">
                <p className="text-xs font-bold uppercase tracking-wider mb-2 opacity-80 flex items-center gap-1"><Lock size={14} /> Net Total Profit (All Time)</p>
                <p className="text-3xl font-black">₹{savedBills.reduce((sum, b) => sum + b.totalProfit, 0).toLocaleString()}</p>
              </div>
            </div>
          </div>
        ) : activeTab === "profit" ? (
          <ProfitHistoryTab savedBills={savedBills} />
        ) : activeTab === "customers" ? (
          <CustomerHistoryTab
            savedBills={savedBills}
            onViewCustomer={setSelectedCustomer}
            onDeleteCustomer={setCustomerToDelete}
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center px-4 animate-in fade-in duration-300 min-h-[50vh]">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <p className="text-3xl">🚧</p>
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2 capitalize">{activeTab} Page</h2>
            <p className="text-sm text-gray-500 max-w-xs">
              This section is under construction. It will be available in future updates.
            </p>
          </div>
        )}
      </main>

      {isModalOpen && (
        <ItemFormModal
          item={editingItem}
          onSave={handleSaveItem}
          onCancel={() => setIsModalOpen(false)}
        />
      )}

      {isCustomerBillOpen && (currentSavedBill || viewingHistoryBill) && (
        <CustomerBillModal
          isOpen={isCustomerBillOpen}
          onClose={() => {
            setIsCustomerBillOpen(false);
            if (viewingHistoryBill) setViewingHistoryBill(null);
          }}
          customerInfo={
            viewingHistoryBill ? {
              name: viewingHistoryBill.customerName,
              phone: viewingHistoryBill.phone,
              vehicleName: viewingHistoryBill.vehicleName,
              vehicleNumber: viewingHistoryBill.vehicleNumber,
              date: viewingHistoryBill.date
            } : {
              name: currentSavedBill.customerName,
              phone: currentSavedBill.phone,
              vehicleName: currentSavedBill.vehicleName,
              vehicleNumber: currentSavedBill.vehicleNumber,
              date: currentSavedBill.date
            }
          }
          items={viewingHistoryBill ? viewingHistoryBill.items : currentSavedBill.items}
          totalAmount={viewingHistoryBill ? viewingHistoryBill.totalAmount : currentSavedBill.totalAmount}
          billNumber={viewingHistoryBill ? viewingHistoryBill.billNumber : currentSavedBill.billNumber}
        />
      )}

      {isProfitBillOpen && (currentSavedBill || viewingHistoryBill) && (
        <ProfitBillModal
          isOpen={isProfitBillOpen}
          onClose={() => {
            setIsProfitBillOpen(false);
            if (viewingHistoryBill) setViewingHistoryBill(null);
          }}
          customerInfo={
            viewingHistoryBill ? {
              name: viewingHistoryBill.customerName,
              phone: viewingHistoryBill.phone,
              vehicleName: viewingHistoryBill.vehicleName,
              vehicleNumber: viewingHistoryBill.vehicleNumber,
              date: viewingHistoryBill.date
            } : {
              name: currentSavedBill.customerName,
              phone: currentSavedBill.phone,
              vehicleName: currentSavedBill.vehicleName,
              vehicleNumber: currentSavedBill.vehicleNumber,
              date: currentSavedBill.date
            }
          }
          items={viewingHistoryBill ? viewingHistoryBill.items : currentSavedBill.items}
          totalProfit={viewingHistoryBill ? viewingHistoryBill.totalProfit : currentSavedBill.totalProfit}
          billNumber={viewingHistoryBill ? viewingHistoryBill.billNumber : currentSavedBill.billNumber}
        />
      )}

      <CustomerDetailModal
        isOpen={!!selectedCustomer}
        onClose={() => setSelectedCustomer(null)}
        customer={selectedCustomer}
        bills={selectedCustomer ? savedBills.filter(b => {
          const k = getCustomerKey(b);
          return k === selectedCustomer.key;
        }).sort((a, b) => b.id > a.id ? 1 : -1) : []}
        onViewCustomerBill={(bill) => {
          setViewingHistoryBill(bill);
          setIsCustomerBillOpen(true);
        }}
        onViewProfitBill={(bill) => {
          setViewingHistoryBill(bill);
          setIsProfitBillOpen(true);
        }}
      />

      {customerToDelete && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white p-6 rounded-3xl shadow-xl max-w-sm w-full animate-in zoom-in-95 duration-200">
            <h3 className="text-[18px] font-black text-gray-900 mb-2 tracking-tight">Delete Customer History?</h3>
            <p className="text-[14px] text-gray-600 mb-6 font-medium leading-snug">
              This will remove all saved bills for <strong className="text-gray-900">{customerToDelete.name || "this customer"}</strong> from history. This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setCustomerToDelete(null)}
                className="flex-1 bg-gray-50 text-gray-700 hover:bg-gray-100 py-3 rounded-xl text-[14px] font-bold transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const billNumbersToDelete = savedBills.filter((b) => {
                    const k = getCustomerKey(b);
                    return k === customerToDelete.key;
                  }).map(b => b.billNumber).filter(Boolean);

                  deleteCustomerBills(customerToDelete.key);
                  import("@/lib/billStorage").then((module) => {
                    setSavedBills(module.getBills());
                  });
                  setCustomerToDelete(null);

                  if (billNumbersToDelete.length > 0) {
                    runAutoSync(async () => {
                      const { deleteBillsFromCloudByBillNumbers } = await import("@/lib/cloudStorage");
                      return deleteBillsFromCloudByBillNumbers(billNumbersToDelete);
                    });
                  }
                }}
                className="flex-1 bg-red-600 text-white hover:bg-red-700 py-3 rounded-xl text-[14px] font-bold shadow-[0_4px_12px_rgb(220,38,38,0.25)] hover:shadow-[0_6px_16px_rgb(220,38,38,0.35)] hover:-translate-y-0.5 transition-all"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSaveSettings={handleSaveSettings}
        onResetSettings={handleResetSettings}
        onExportBackup={handleExportBackup}
        onImportBackup={handleImportBackup}
        onClearLocalData={handleClearLocalData}
        deferredPrompt={deferredPrompt}
        onInstallApp={handleInstallApp}
      />

      {syncMessage && (
        <div className={`fixed bottom-24 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full text-[13px] font-bold shadow-lg z-50 flex items-center gap-2 animate-in slide-in-from-bottom-5 duration-300 ${
          syncMessage.type === "error" 
            ? "bg-red-600 text-white" 
            : "bg-gray-900 text-white"
        }`}>
          {syncMessage.type === "error" ? "⚠️" : "☁️"} {syncMessage.text}
        </div>
      )}
    </div>
  );
}
