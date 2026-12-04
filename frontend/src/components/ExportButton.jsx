import { useState, useRef, useEffect } from "react";
import { Download, FileText, Sheet, ChevronDown } from "lucide-react";

/**
 * Tombol dropdown export PDF & Excel.
 *
 * Props:
 *   onExportPDF   {function}  - dipanggil saat klik "Export PDF"
 *   onExportExcel {function}  - dipanggil saat klik "Export Excel"
 *   disabled      {boolean}   - nonaktifkan tombol (opsional)
 */
export default function ExportButton({ onExportPDF, onExportExcel, disabled = false }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Tutup dropdown ketika klik di luar
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handle = (fn) => {
    setOpen(false);
    fn();
  };

  return (
    <div className="relative" ref={ref}>
      <button
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
        className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold uppercase tracking-wider transition-all border shadow-sm
          ${disabled
            ? "bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed"
            : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:border-slate-300 active:scale-[0.98]"
          }`}
      >
        <Download className="w-4 h-4" />
        Export
        <ChevronDown
          className={`w-4 h-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="rounded absolute right-0 mt-1 w-48 bg-white border border-slate-200 shadow-lg z-50 py-1">
          <button
            onClick={() => handle(onExportPDF)}
            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-red-50 hover:text-red-700 transition-colors text-left"
          >
            <FileText className="w-4 h-4 text-red-500" />
            Export PDF
          </button>
          <button
            onClick={() => handle(onExportExcel)}
            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-green-50 hover:text-green-700 transition-colors text-left"
          >
            <Sheet className="w-4 h-4 text-green-600" />
            Export Excel
          </button>
        </div>
      )}
    </div>
  );
}
