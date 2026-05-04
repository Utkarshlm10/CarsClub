import { useState, useEffect } from "react";
import { X, Save, RotateCcw, Download, CheckCircle2 } from "lucide-react";
import Image from "next/image";
import DataBackupSection from "@/components/DataBackupSection";
import CloudSyncSection from "@/components/CloudSyncSection";

export default function SettingsModal({ isOpen, onClose, settings, onSaveSettings, onResetSettings, onExportBackup, onImportBackup, onClearLocalData, deferredPrompt, onInstallApp }) {
  const [formData, setFormData] = useState({});

  useEffect(() => {
    if (settings) {
      // Keep draft fields aligned when the modal opens or settings are restored/imported.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFormData(settings);
    }
  }, [settings, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSaveSettings(formData);
  };

  const handleReset = () => {
    if (confirm("Reset to default settings?")) {
      onResetSettings();
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="relative w-24 h-8 shrink-0">
              <Image src="/branding/cars-club-logo.png" alt="Cars Club" fill className="object-contain object-left" sizes="96px" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 border-l border-gray-200 pl-3">Owner Settings</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <X size={20} className="text-gray-500" />
          </button>
        </div>
        
        <div className="p-6 overflow-y-auto">
          <form id="settings-form" onSubmit={handleSubmit} className="space-y-4">
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Garage Name</label>
                <input required type="text" name="garageName" value={formData.garageName || ""} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue transition-all" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Subtitle</label>
                <input type="text" name="subtitle" value={formData.subtitle || ""} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue transition-all" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Owner Name</label>
                <input type="text" name="ownerName" value={formData.ownerName || ""} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue transition-all" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Bill Prefix</label>
                <input required type="text" name="billPrefix" value={formData.billPrefix || ""} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue transition-all uppercase" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Phone</label>
                <input type="text" name="phone" value={formData.phone || ""} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue transition-all" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">GST Number</label>
                <input type="text" name="gstNumber" value={formData.gstNumber || ""} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue transition-all uppercase" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Address</label>
              <input type="text" name="address" value={formData.address || ""} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue transition-all" />
            </div>

            <hr className="border-gray-100 my-4" />
            <h3 className="text-sm font-bold text-gray-800">Login Credentials</h3>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">User ID</label>
                <input required type="text" name="userId" value={formData.userId || ""} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue transition-all" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Password</label>
                <input required type="text" name="password" value={formData.password || ""} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue transition-all" />
              </div>
            </div>
            
          </form>

          {/* ── PWA / App Install ──────────────────────── */}
          <hr className="border-gray-100 my-5" />
          <div>
            <h3 className="text-sm font-bold text-gray-800 mb-3 flex items-center gap-2">
              <Download size={15} className="text-brand-blue" />
              App Installation
            </h3>
            {deferredPrompt ? (
              <div className="bg-blue-50 border border-brand-blue/20 rounded-2xl p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-bold text-gray-900">Install Cars Club</p>
                  <p className="text-xs text-gray-500 mt-0.5">Add to your home screen for quick offline access.</p>
                </div>
                <button
                  type="button"
                  onClick={onInstallApp}
                  className="shrink-0 bg-brand-blue text-white px-4 py-2 rounded-xl text-xs font-bold shadow-md shadow-brand-blue/20 hover:bg-blue-700 hover:-translate-y-0.5 active:translate-y-0 transition-all"
                >
                  Install
                </button>
              </div>
            ) : (
              <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4 flex items-start gap-3">
                <CheckCircle2 size={16} className="text-brand-green shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-gray-700">App already installed or not supported</p>
                  <p className="text-xs text-gray-400 mt-0.5">To install manually: open Chrome → menu (⋮) → &ldquo;Add to Home Screen&rdquo;.</p>
                </div>
              </div>
            )}
          </div>

          {/* ── Cloud Sync ─────────────────────────────── */}
          <hr className="border-gray-100 my-5" />
          <CloudSyncSection />

          {/* ── Data Backup ────────────────────────────── */}
          <hr className="border-gray-100 my-5" />
          <DataBackupSection
            onExportBackup={onExportBackup}
            onImportBackup={onImportBackup}
            onClearLocalData={onClearLocalData}
          />
        </div>

        <div className="p-6 border-t border-gray-100 flex justify-between">
          <button 
            type="button"
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-colors"
          >
            <RotateCcw size={16} /> Reset Default
          </button>
          
          <div className="flex gap-3">
            <button 
              type="button" 
              onClick={onClose}
              className="px-4 py-2 text-sm font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit"
              form="settings-form"
              className="px-6 py-2 text-sm font-bold text-white bg-brand-blue hover:bg-blue-700 rounded-xl shadow-md shadow-brand-blue/20 transition-all flex items-center gap-2"
            >
              <Save size={16} /> Save Settings
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
