"use client";

import { useState, useRef } from "react";
import { Download, Upload, Trash2, ShieldAlert, CheckCircle, XCircle, AlertTriangle } from "lucide-react";

/**
 * DataBackupSection
 *
 * Props:
 *  onExportBackup  – () => void  (parent reads storage & triggers download)
 *  onImportBackup  – (file: File) => Promise<{ ok: boolean; message: string }>
 *  onClearLocalData – () => Promise<void>
 */
export default function DataBackupSection({ onExportBackup, onImportBackup, onClearLocalData }) {
  const fileInputRef = useRef(null);

  // feedback state
  const [feedback, setFeedback] = useState(null); // { type: "success"|"error", message: string }
  const [isBusy, setIsBusy] = useState(false);

  // clear-data confirmation dialog
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const showFeedback = (type, message) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback(null), 4000);
  };

  /* ── Export ── */
  const handleExport = () => {
    try {
      onExportBackup();
      showFeedback("success", "Backup exported successfully.");
    } catch (err) {
      showFeedback("error", "Export failed. Please try again.");
    }
  };

  /* ── Import ── */
  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!fileInputRef.current) return;
    fileInputRef.current.value = ""; // reset so same file can be picked again

    if (!file) return;
    if (!file.name.endsWith(".json")) {
      showFeedback("error", "Invalid file type. Please select a .json backup file.");
      return;
    }

    // Read & validate JSON before asking for confirmation
    let parsed;
    try {
      const text = await file.text();
      parsed = JSON.parse(text);
    } catch {
      showFeedback("error", "The file is not valid JSON. Please select a correct backup file.");
      return;
    }

    // Basic structure validation
    const hasBills = Array.isArray(parsed?.bills);
    const hasApp = parsed?.app === "Cars Club";

    if (!hasBills) {
      showFeedback("error", "Invalid backup file. The file does not contain a valid bills array.");
      return;
    }

    if (!hasApp) {
      // warn but still allow if bills array is present
      const proceed = confirm(
        "This backup file does not appear to be from Cars Club.\n\nIt still contains a bills array. Import anyway?"
      );
      if (!proceed) return;
    } else {
      const proceed = confirm(
        "Importing this backup will replace your current local data. Continue?"
      );
      if (!proceed) return;
    }

    setIsBusy(true);
    try {
      const result = await onImportBackup(parsed);
      if (result?.ok) {
        showFeedback("success", result.message || "Backup imported successfully.");
      } else {
        showFeedback("error", result?.message || "Import failed. Please try again.");
      }
    } catch {
      showFeedback("error", "An unexpected error occurred during import.");
    } finally {
      setIsBusy(false);
    }
  };

  /* ── Clear ── */
  const handleClearConfirmed = async () => {
    setShowClearConfirm(false);
    setIsBusy(true);
    try {
      await onClearLocalData();
      showFeedback("success", "All local data has been cleared successfully.");
    } catch {
      showFeedback("error", "Failed to clear data. Please try again.");
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className="mt-2">
      {/* Section title */}
      <div className="flex items-center gap-2 mb-1">
        <ShieldAlert size={15} className="text-gray-400" />
        <h3 className="text-sm font-bold text-gray-800">Data Backup</h3>
      </div>

      {/* Helper text */}
      <p className="text-xs text-gray-500 leading-relaxed mb-4">
        Your data is currently stored on this device. Export backups regularly to avoid losing bill history.
      </p>

      {/* Feedback banner */}
      {feedback && (
        <div
          className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium mb-4 border ${
            feedback.type === "success"
              ? "bg-green-50 text-green-700 border-green-200"
              : "bg-red-50 text-red-600 border-red-200"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle size={16} className="shrink-0" />
          ) : (
            <XCircle size={16} className="shrink-0" />
          )}
          {feedback.message}
        </div>
      )}

      {/* Action cards */}
      <div className="grid grid-cols-1 gap-3">

        {/* Export */}
        <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 flex items-start gap-3">
          <div className="w-9 h-9 bg-white rounded-xl shadow-sm border border-blue-100 flex items-center justify-center text-brand-blue shrink-0 mt-0.5">
            <Download size={16} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-gray-900">Export Backup</p>
            <p className="text-xs text-gray-500 mt-0.5 leading-snug">
              Download all bills and settings as a JSON file.
            </p>
          </div>
          <button
            onClick={handleExport}
            disabled={isBusy}
            className="shrink-0 self-center bg-brand-blue text-white px-4 py-2 rounded-xl text-xs font-bold shadow-sm shadow-brand-blue/20 hover:bg-blue-700 active:scale-95 transition-all disabled:opacity-50"
          >
            Export
          </button>
        </div>

        {/* Import */}
        <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4 flex items-start gap-3">
          <div className="w-9 h-9 bg-white rounded-xl shadow-sm border border-gray-200 flex items-center justify-center text-gray-500 shrink-0 mt-0.5">
            <Upload size={16} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-gray-900">Import Backup</p>
            <p className="text-xs text-gray-500 mt-0.5 leading-snug">
              Restore bills and settings from a backup file.
            </p>
          </div>
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isBusy}
            className="shrink-0 self-center bg-white text-gray-700 border border-gray-300 px-4 py-2 rounded-xl text-xs font-bold hover:bg-gray-100 active:scale-95 transition-all disabled:opacity-50"
          >
            {isBusy ? "Importing…" : "Import"}
          </button>
          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>

        {/* Clear Data */}
        <div className="bg-red-50 border border-red-100 rounded-2xl p-4 flex items-start gap-3">
          <div className="w-9 h-9 bg-white rounded-xl shadow-sm border border-red-100 flex items-center justify-center text-red-500 shrink-0 mt-0.5">
            <Trash2 size={16} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-gray-900">Clear Local Data</p>
            <p className="text-xs text-gray-500 mt-0.5 leading-snug">
              Permanently delete all bills and settings from this device.
            </p>
          </div>
          <button
            onClick={() => setShowClearConfirm(true)}
            disabled={isBusy}
            className="shrink-0 self-center bg-red-600 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-sm shadow-red-500/20 hover:bg-red-700 active:scale-95 transition-all disabled:opacity-50"
          >
            Clear
          </button>
        </div>
      </div>

      {/* Clear-data confirmation dialog (in-component, not browser confirm) */}
      {showClearConfirm && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white p-6 rounded-3xl shadow-2xl max-w-sm w-full animate-in zoom-in-95 duration-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center shrink-0">
                <AlertTriangle size={20} className="text-red-600" />
              </div>
              <h3 className="text-[17px] font-black text-gray-900 tracking-tight leading-snug">
                Clear All Local Data?
              </h3>
            </div>
            <p className="text-[13px] text-gray-600 font-medium leading-relaxed mb-6">
              This will <strong className="text-gray-900">permanently delete</strong> all saved bills and
              settings from this device. <span className="text-red-600 font-bold">This cannot be undone.</span>
              <br /><br />
              Export a backup first if you want to keep your data.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowClearConfirm(false)}
                className="flex-1 bg-gray-50 text-gray-700 hover:bg-gray-100 py-3 rounded-xl text-[14px] font-bold transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleClearConfirmed}
                className="flex-1 bg-red-600 text-white hover:bg-red-700 py-3 rounded-xl text-[14px] font-bold shadow-[0_4px_12px_rgb(220,38,38,0.25)] hover:shadow-[0_6px_16px_rgb(220,38,38,0.35)] hover:-translate-y-0.5 transition-all"
              >
                Yes, Clear Everything
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
