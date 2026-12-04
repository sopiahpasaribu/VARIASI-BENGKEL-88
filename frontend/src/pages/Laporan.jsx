import { useState } from "react";
import { useStore } from "../store/useStore";
import {
  TrendingUp,
  Wrench,
  ShoppingBag,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  PackageSearch,
  Calendar,
  ChevronDown,
} from "lucide-react";
import ExportButton from "../components/ExportButton";
import Pagination from "../components/Pagination";
import {
  exportLaporanPendapatanPDF,
  exportLaporanPendapatanExcel,
  exportLaporanBahanPDF,
  exportLaporanBahanExcel,
} from "../lib/exportUtils";
const tabs = [
  { id: "pendapatan", label: "Laporan Pendapatan", icon: TrendingUp },
  { id: "bahan", label: "Keluar Masuk Barang", icon: PackageSearch },
];
export default function Laporan() {
  const transactions = useStore((state) => state.transactions) || [];
  const materialLogs = useStore((state) => state.materialLogs) || [];
  const user = useStore((state) => state.user);
  const isAdmin = user?.role === "ADMIN";
  const [activeTab, setActiveTab] = useState("pendapatan");
  const [filterBulan, setFilterBulan] = useState(""); 
  const [currentPagePendapatan, setCurrentPagePendapatan] = useState(1);
  const [itemsPerPagePendapatan, setItemsPerPagePendapatan] = useState(5);
  const [currentPageBahan, setCurrentPageBahan] = useState(1);
  const [itemsPerPageBahan, setItemsPerPageBahan] = useState(5);
  
  const [filterTipe, setFilterTipe] = useState("");
  
  // ── Pendapatan ──────────────────────────────────────────
  const filteredTrx = transactions.filter((t) => {
    const matchBulan = filterBulan ? t.tanggal?.startsWith(filterBulan) : true;
    const matchTipe = filterTipe ? t.jenisTransaksi === filterTipe : true;
    return matchBulan && matchTipe;
  });
  const totalJasa = filteredTrx.reduce((s, t) => s + (t.jasaMekanik || 0), 0);
  const totalSparepart = filteredTrx.reduce(
    (s, t) => s + (t.totalHargaBahan || 0),
    0,
  );
  const totalPendapatan = totalJasa + totalSparepart;
  const serviceCount = filteredTrx.filter(
    (t) => t.jenisTransaksi === "service",
  ).length;
  const penjualanCount = filteredTrx.filter(
    (t) => t.jenisTransaksi === "penjualan",
  ).length;  // ── Material Logs ────────────────────────────────────────
  const filteredLogs = materialLogs.filter((l) => {
    const matchBulan = filterBulan ? l.tanggal?.startsWith(filterBulan) : true;
    const matchTipe = filterTipe ? l.type === filterTipe : true;
    return matchBulan && matchTipe;
  });
  const logsIn = filteredLogs.filter((l) => l.type === "IN");
  const logsOut = filteredLogs.filter((l) => l.type === "OUT");
  const totalIn = logsIn.reduce((s, l) => s + l.qty, 0);
  const totalOut = logsOut.reduce((s, l) => s + l.qty, 0);
  // Generate month options from all data
  const allDates = [
    ...transactions.map((t) => t.tanggal),
    ...materialLogs.map((l) => l.tanggal),
  ].filter(Boolean);
  const months = [...new Set(allDates.map((d) => d.slice(0, 7)))]
    .sort()
    .reverse();

  // Pagination Logic
  const totalPagesPendapatan = Math.ceil(filteredTrx.length / itemsPerPagePendapatan);
  const paginatedTrx = filteredTrx.slice(
    (currentPagePendapatan - 1) * itemsPerPagePendapatan,
    currentPagePendapatan * itemsPerPagePendapatan
  );

  const totalPagesBahan = Math.ceil(filteredLogs.length / itemsPerPageBahan);
  const paginatedLogs = filteredLogs.slice(
    (currentPageBahan - 1) * itemsPerPageBahan,
    currentPageBahan * itemsPerPageBahan
  );

  const filterAndExportControls = (
    <div className="flex flex-col sm:flex-row items-center gap-3">
      {/* Filter Tipe */}
      <div className="relative">
        <select
          value={filterTipe}
          onChange={(e) => {
            setFilterTipe(e.target.value);
            setCurrentPagePendapatan(1);
            setCurrentPageBahan(1);
          }}
          className="appearance-none pl-4 pr-10 py-2.5 border-2 border-slate-200 text-slate-700 text-sm font-bold focus:outline-none focus:border-red-600 bg-white cursor-pointer"
        >
          <option value="">Semua Tipe</option>
          {activeTab === "pendapatan" ? (
            <>
              <option value="service">Service</option>
              <option value="penjualan">Penjualan</option>
            </>
          ) : (
            <>
              <option value="IN">Masuk</option>
              <option value="OUT">Keluar</option>
            </>
          )}
        </select>
        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
      </div>

      <div className="relative">
        <select
          value={filterBulan}
          onChange={(e) => {
            setFilterBulan(e.target.value);
            setCurrentPagePendapatan(1);
            setCurrentPageBahan(1);
          }}
          className="appearance-none pl-4 pr-10 py-2.5 border-2 border-slate-200 text-slate-700 text-sm font-bold focus:outline-none focus:border-red-600 bg-white cursor-pointer"
        >
          <option value="">Semua Periode</option>
          {months.map((m) => {
            const [y, mo] = m.split("-");
            const label = new Date(y, parseInt(mo) - 1).toLocaleDateString(
              "id-ID",
              { month: "long", year: "numeric" },
            );
            return (
              <option key={m} value={m}>
                {label}
              </option>
            );
          })}
        </select>
        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
      </div>
      <ExportButton
        disabled={
          (activeTab === "pendapatan" && filteredTrx.length === 0) ||
          (activeTab === "bahan" && filteredLogs.length === 0)
        }
        onExportPDF={() =>
          activeTab === "pendapatan"
            ? exportLaporanPendapatanPDF(filteredTrx, { bulan: filterBulan })
            : exportLaporanBahanPDF(filteredLogs, { bulan: filterBulan })
        }
        onExportExcel={() =>
          activeTab === "pendapatan"
            ? exportLaporanPendapatanExcel(filteredTrx, { bulan: filterBulan })
            : exportLaporanBahanExcel(filteredLogs, { bulan: filterBulan })
        }
      />
    </div>
  );

  return (
    <div className="space-y-6">
      {" "}
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <p className="text-xs font-black text-red-600 uppercase tracking-[0.2em] mb-1">
            Analitik
          </p>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight uppercase">
            Laporan
          </h1>
          <p className="text-slate-500 mt-1 text-sm font-medium">
            Rekapitulasi pendapatan dan pergerakan stok bengkel.
          </p>
        </div>
      </div>{" "}
      {/* Tabs */}{" "}
      <div className="rounded flex border-b-2 border-slate-200 gap-0">
        {" "}
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setFilterTipe("");
                setCurrentPagePendapatan(1);
                setCurrentPageBahan(1);
              }}
              className={`flex items-center gap-2 px-6 py-3 text-sm font-black uppercase tracking-wider border-b-2 -mb-0.5 transition-all ${activeTab === tab.id ? "border-red-600 text-red-600" : "border-transparent text-slate-400 hover:text-slate-700"}`}
            >
              {" "}
              <Icon className="w-4 h-4" /> {tab.label}{" "}
            </button>
          );
        })}{" "}
      </div>{" "}
      {/* ── TAB: PENDAPATAN ── */}{" "}
      {activeTab === "pendapatan" && (
        <div className="space-y-6">
          {" "}
          {/* Summary Cards */}{" "}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded bg-gradient-to-br from-red-600 to-[#0a0a0a] p-6 relative overflow-hidden">
              <div className="absolute bottom-0 left-0 w-1 h-full bg-black/20" />
              <p className="text-[10px] font-black text-white/70 uppercase tracking-[0.2em] mb-3">
                Total Pendapatan
              </p>
              <p className="text-2xl font-black text-white leading-none">
                Rp {totalPendapatan.toLocaleString("id-ID")}
              </p>
              <p className="text-xs text-white/80 mt-2 font-medium">
                {filteredTrx.length} transaksi
              </p>
            </div>
            <div className="rounded bg-gradient-to-br from-red-600 to-[#0a0a0a] p-6 relative overflow-hidden">
              <div className="flex items-center gap-2 mb-3 relative z-10">
                <div className="w-6 h-6 bg-white/10 rounded flex items-center justify-center">
                  <Wrench className="w-3.5 h-3.5 text-white" />
                </div>
                <p className="text-[10px] font-black text-white/70 uppercase tracking-[0.15em]">
                  Pendapatan Jasa
                </p>
              </div>
              <p className="text-2xl font-black text-white relative z-10">
                Rp {totalJasa.toLocaleString("id-ID")}
              </p>
              <p className="text-xs text-white/80 mt-1 relative z-10">
                {serviceCount} service
              </p>
            </div>
            <div className="rounded bg-gradient-to-br from-red-600 to-[#0a0a0a] p-6 relative overflow-hidden">
              <div className="flex items-center gap-2 mb-3 relative z-10">
                <div className="w-6 h-6 bg-white/10 rounded flex items-center justify-center">
                  <ShoppingBag className="w-3.5 h-3.5 text-white" />
                </div>
                <p className="text-[10px] font-black text-white/70 uppercase tracking-[0.15em]">
                  Pendapatan Penjualan
                </p>
              </div>
              <p className="text-2xl font-black text-white relative z-10">
                Rp {totalSparepart.toLocaleString("id-ID")}
              </p>
              <p className="text-xs text-white/80 mt-1 relative z-10">
                {penjualanCount} penjualan
              </p>
            </div>
          </div>{" "}
          {/* Table */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-center gap-3">
              <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider">
                Rincian Transaksi
              </h2>
            </div>
            {filterAndExportControls}
          </div>
          <div>
            <div className="rounded bg-white border border-slate-100 overflow-hidden">
              <div className="overflow-x-auto">
                {" "}
                <table className="min-w-full divide-y divide-slate-50">
                  {" "}
                  <thead className="bg-red-600 ">
                    {" "}
                    <tr>
                      {" "}
                      {[
                        "Tanggal & ID",
                        "Tipe",
                        "Jasa Mekanik",
                        "Sparepart",
                        "Total",
                      ].map((h, i) => (
                        <th
                          key={h}
                          className={`px-6 py-4 text-xs font-bold text-white uppercase tracking-wider ${i >= 2 ? "text-right" : "text-left"}`}
                        >
                          {h}
                        </th>
                      ))}{" "}
                    </tr>{" "}
                  </thead>{" "}
                  <tbody className="divide-y divide-slate-50">
                    {" "}
                    {paginatedTrx.length > 0 ? (
                      paginatedTrx.map((trx) => (
                        <tr
                          key={trx.id}
                          className="hover:bg-slate-50/80 transition-colors"
                        >
                          {" "}
                          <td className="px-6 py-4">
                            {" "}
                            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                              {" "}
                              <Calendar className="w-3.5 h-3.5 text-slate-400" />{" "}
                              {new Date(trx.tanggal).toLocaleDateString("id-ID", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })}{" "}
                            </div>{" "}
                            <div className="text-xs text-slate-400 mt-0.5">
                              {trx.id}
                            </div>{" "}
                          </td>{" "}
                          <td className="px-6 py-4">
                            {" "}
                            {trx.jenisTransaksi === "service" ? (
                              <span className="inline-flex items-center gap-1.5 px-2 py-1 bg-red-50 text-red-700 text-[10px] font-black uppercase tracking-wider">
                                {" "}
                                <Wrench className="w-3 h-3" /> Service{" "}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 px-2 py-1 bg-yellow-50 text-yellow-700 text-[10px] font-black uppercase tracking-wider">
                                {" "}
                                <ShoppingBag className="w-3 h-3" /> Penjualan{" "}
                              </span>
                            )}{" "}
                          </td>{" "}
                          <td className="px-6 py-4 text-right text-sm font-semibold text-slate-700">
                            Rp {(trx.jasaMekanik || 0).toLocaleString("id-ID")}
                          </td>{" "}
                          <td className="px-6 py-4 text-right text-sm font-semibold text-slate-700">
                            Rp{" "}
                            {(trx.totalHargaBahan || 0).toLocaleString("id-ID")}
                          </td>{" "}
                          <td className="px-6 py-4 text-right text-sm font-black text-slate-900">
                            Rp {(trx.totalBiaya || 0).toLocaleString("id-ID")}
                          </td>{" "}
                        </tr>
                      ))
                    ) : (
                      <tr>
                        {" "}
                        <td colSpan="5" className="px-6 py-16 text-center">
                          {" "}
                          <BarChart3 className="w-10 h-10 text-slate-200 mx-auto mb-3" />{" "}
                          <p className="text-slate-400 font-semibold text-sm">
                            Belum ada data pendapatan.
                          </p>{" "}
                        </td>{" "}
                      </tr>
                    )}{" "}
                  </tbody>{" "}
                </table>{" "}
              </div>{" "}
            </div>{" "}
            {filteredTrx.length > 0 && (
              <Pagination
                currentPage={currentPagePendapatan}
                totalPages={totalPagesPendapatan}
                onPageChange={setCurrentPagePendapatan}
                totalItems={filteredTrx.length}
                itemsPerPage={itemsPerPagePendapatan}
                onItemsPerPageChange={setItemsPerPagePendapatan}
              />
            )}
          </div>
        </div>
      )}{" "}
      {/* ── TAB: KELUAR MASUK BAHAN ── */}{" "}
      {activeTab === "bahan" && (
        <div className="space-y-6">
          {" "}
          {/* Summary */}{" "}
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded bg-gradient-to-br from-red-600 to-[#0a0a0a] p-6 relative overflow-hidden">
              <div className="flex items-center gap-2 mb-3 relative z-10">
                <div className="w-6 h-6 bg-white/10 rounded flex items-center justify-center">
                  <ArrowDownRight className="w-3.5 h-3.5 text-white" />
                </div>
                <p className="text-[10px] font-black text-white/70 uppercase tracking-[0.15em]">
                  Total Masuk
                </p>
              </div>
              <p className="text-3xl font-black text-white relative z-10">
                {totalIn}{" "}
                <span className="text-base font-bold text-white/80">
                  unit
                </span>
              </p>
              <p className="text-xs text-white/80 mt-1 relative z-10">
                {logsIn.length} transaksi masuk
              </p>
            </div>
            <div className="rounded bg-gradient-to-br from-red-600 to-[#0a0a0a] p-6 relative overflow-hidden">
              <div className="flex items-center gap-2 mb-3 relative z-10">
                <div className="w-6 h-6 bg-white/10 rounded flex items-center justify-center">
                  <ArrowUpRight className="w-3.5 h-3.5 text-white" />
                </div>
                <p className="text-[10px] font-black text-white/70 uppercase tracking-[0.15em]">
                  Total Keluar
                </p>
              </div>
              <p className="text-3xl font-black text-white relative z-10">
                {totalOut}{" "}
                <span className="text-base font-bold text-white/80">unit</span>
              </p>
              <p className="text-xs text-white/80 mt-1 relative z-10">
                {logsOut.length} transaksi keluar
              </p>
            </div>
          </div>{" "}
          {/* Table */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-center gap-3">
              <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider">
                Riwayat Pergerakan Stok
              </h2>
            </div>
            {filterAndExportControls}
          </div>
          <div>
            <div className="rounded bg-white border border-slate-100 overflow-hidden">
              <div className="overflow-x-auto">
                {" "}
                <table className="min-w-full divide-y divide-slate-50">
                  {" "}
                  <thead className="bg-red-600 ">
                    {" "}
                    <tr>
                      {" "}
                      {["Tanggal", "Nama Barang", "Tipe", "Qty", "Keterangan"].map(
                        (h, i) => (
                          <th
                            key={h}
                            className={`px-6 py-4 text-xs font-bold text-white uppercase tracking-wider ${i === 3 ? "text-right" : "text-left"}`}
                          >
                            {h}
                          </th>
                        ),
                      )}{" "}
                    </tr>{" "}
                  </thead>{" "}
                  <tbody className="divide-y divide-slate-50">
                    {" "}
                    {paginatedLogs.length > 0 ? (
                      paginatedLogs.map((log) => (
                        <tr
                          key={log.id}
                          className="hover:bg-slate-50/80 transition-colors"
                        >
                          {" "}
                          <td className="px-6 py-4 text-sm font-semibold text-slate-900 whitespace-nowrap">
                            {" "}
                            {new Date(log.tanggal).toLocaleDateString("id-ID", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}{" "}
                          </td>{" "}
                          <td className="px-6 py-4 text-sm font-bold text-slate-900 whitespace-nowrap">
                            {log.nama}
                          </td>{" "}
                          <td className="px-6 py-4 whitespace-nowrap">
                            {" "}
                            {log.type === "IN" ? (
                              <span className="inline-flex items-center gap-1.5 px-2 py-1 bg-emerald-50 text-emerald-700 text-[10px] font-black uppercase tracking-wider">
                                {" "}
                                <ArrowDownRight className="w-3 h-3" /> Masuk{" "}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 px-2 py-1 bg-red-50 text-red-700 text-[10px] font-black uppercase tracking-wider">
                                {" "}
                                <ArrowUpRight className="w-3 h-3" /> Keluar{" "}
                              </span>
                            )}{" "}
                          </td>{" "}
                          <td className="px-6 py-4 text-right text-sm font-black text-slate-900 whitespace-nowrap">
                            {" "}
                            {log.type === "IN" ? "+" : "-"}
                            {log.qty}{" "}
                          </td>{" "}
                          <td
                            className="px-6 py-4 text-sm text-slate-500 font-medium max-w-[220px] truncate"
                            title={log.keterangan}
                          >
                            {" "}
                            {log.keterangan || "-"}{" "}
                          </td>{" "}
                        </tr>
                      ))
                    ) : (
                      <tr>
                        {" "}
                        <td colSpan="5" className="px-6 py-16 text-center">
                          {" "}
                          <PackageSearch className="w-10 h-10 text-slate-200 mx-auto mb-3" />{" "}
                          <p className="text-slate-400 font-semibold text-sm">
                            Belum ada riwayat pergerakan barang.
                          </p>{" "}
                        </td>{" "}
                      </tr>
                    )}{" "}
                  </tbody>{" "}
                </table>{" "}
              </div>{" "}
            </div>{" "}
            {filteredLogs.length > 0 && (
              <Pagination
                currentPage={currentPageBahan}
                totalPages={totalPagesBahan}
                onPageChange={setCurrentPageBahan}
                totalItems={filteredLogs.length}
                itemsPerPage={itemsPerPageBahan}
                onItemsPerPageChange={setItemsPerPageBahan}
              />
            )}
          </div>
        </div>
      )}{" "}
    </div>
  );
}
