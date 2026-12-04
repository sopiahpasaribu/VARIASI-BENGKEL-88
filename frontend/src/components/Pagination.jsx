import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  totalItems,
  itemsPerPage,
  onItemsPerPageChange = () => {}
}) {
  if (totalItems === 0) return null;

  // Tampilkan maksimal 5 nomor halaman
  const getVisiblePages = () => {
    let start = Math.max(1, currentPage - 2);
    let end = Math.min(totalPages, start + 4);
    
    if (end - start < 4) {
      start = Math.max(1, end - 4);
    }
    
    const pages = [];
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  };

  const visiblePages = getVisiblePages();

  return (
    <div className="flex flex-col lg:flex-row items-center justify-between gap-4 pt-4 w-full">
      
      {/* Bagian Kiri: Info Data */}
      <div className="text-xs font-medium text-slate-500 w-full lg:w-auto text-center lg:text-left pl-1">
        Menampilkan{" "}
        <span className="font-bold text-slate-900">
          {(currentPage - 1) * itemsPerPage + 1}
        </span>
        –
        <span className="font-bold text-slate-900">
          {Math.min(currentPage * itemsPerPage, totalItems)}
        </span>{" "}
        dari <span className="font-bold text-slate-900">{totalItems}</span> data
      </div>

      {/* Bagian Kanan: Dropdown Show & Navigasi Halaman */}
      <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-end gap-6 w-full lg:w-auto">
        
        {/* Dropdown Show */}
        <div className="flex items-center gap-2 text-sm text-slate-600 font-medium">
          <span>Show</span>
          <select
            value={itemsPerPage}
            onChange={(e) => {
              onItemsPerPageChange(Number(e.target.value));
              onPageChange(1);
            }}
            className="border border-slate-200 bg-white text-slate-900 text-sm py-1.5 px-2 focus:outline-none focus:border-red-600 transition-colors cursor-pointer font-bold"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={15}>15</option>
            <option value={20}>20</option>
          </select>
        </div>

        {/* Navigasi Halaman */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="w-8 h-8 flex items-center justify-center border border-slate-200 bg-white text-slate-600 hover:text-red-600 hover:border-red-600 disabled:opacity-50 disabled:hover:text-slate-600 disabled:hover:border-slate-200 disabled:bg-slate-50 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          
          {visiblePages.map((page) => (
            <button
              key={page}
              onClick={() => onPageChange(page)}
              className={`w-8 h-8 flex items-center justify-center border text-sm font-bold transition-colors ${
                currentPage === page
                  ? "bg-red-600 border-red-600 text-white shadow-sm"
                  : "bg-white border-slate-200 text-slate-600 hover:border-red-600 hover:text-red-600"
              }`}
            >
              {page}
            </button>
          ))}

          <button
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages || totalPages === 0}
            className="w-8 h-8 flex items-center justify-center border border-slate-200 bg-white text-slate-600 hover:text-red-600 hover:border-red-600 disabled:opacity-50 disabled:hover:text-slate-600 disabled:hover:border-slate-200 disabled:bg-slate-50 transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

      </div>

    </div>
  );
}
