import { useState, useMemo, useEffect } from "react";
import { useStore } from "../store/useStore";
import { Receipt, Calendar, CheckCircle2, Wallet, X } from "lucide-react";
import Pagination from "../components/Pagination";
import ExportButton from "../components/ExportButton";
import { exportRiwayatPDF, exportRiwayatExcel } from "../lib/exportUtils";
export default function RiwayatTransaksi() {
  const transactions = useStore((state) => state.transactions) || [];
  const recordPembayaran = useStore((state) => state.recordPembayaran);
  const user = useStore((state) => state.user);
  const isAdmin = user?.role === "ADMIN";
  const [payingTrx, setPayingTrx] = useState(null);
  const [metode, setMetode] = useState("CASH");
  const [isSubmitting, setIsSubmitting] = useState(false); // Filter States
  const [filterName, setFilterName] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterDate, setFilterDate] = useState("");
  const filteredTransactions = useMemo(() => {
    return transactions.filter((trx) => {
      const matchName = trx.pelanggan
        .toLowerCase()
        .includes(filterName.toLowerCase());
      const matchType =
        filterType === "all" || trx.jenisTransaksi === filterType;
      const matchDate =
        !filterDate ||
        new Date(trx.tanggal).toISOString().split("T")[0] === filterDate;
      return matchName && matchType && matchDate;
    });
  }, [transactions, filterName, filterType, filterDate]); // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredTransactions.slice(start, start + itemsPerPage);
  }, [filteredTransactions, currentPage, itemsPerPage]);
  useEffect(() => {
    setCurrentPage(1);
  }, [filterName, filterType, filterDate]);
  const handleOpenBayar = (trx) => {
    setPayingTrx(trx);
    setMetode("CASH");
  };
  const handleCloseBayar = () => {
    setPayingTrx(null);
  };
  const handleConfirmBayar = async (e) => {
    e.preventDefault();
    if (!payingTrx) return;
    setIsSubmitting(true);
    const success = await recordPembayaran({
      jenisTransaksi: payingTrx.jenisTransaksi,
      idTransaksi: payingTrx.id,
      jumlah_bayar: payingTrx.totalBiaya,
      metode_pembayaran: metode,
    });
    setIsSubmitting(false);
    if (success) setPayingTrx(null);
  };
  return (
    <div className="space-y-6">
      {" "}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight uppercase">
            Riwayat Transaksi
          </h1>
          <p className="text-slate-500 mt-1 text-sm font-medium">
            Daftar seluruh transaksi yang telah selesai.
          </p>
        </div>
        <ExportButton
          disabled={filteredTransactions.length === 0}
          onExportPDF={() => exportRiwayatPDF(filteredTransactions)}
          onExportExcel={() => exportRiwayatExcel(filteredTransactions)}
        />
      </div>
      {/* Filter Section */}
      <div className="flex flex-col sm:flex-row gap-4 mb-4">
        {" "}
        <div className="flex-1">
          {" "}
          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.15em] mb-1.5">
            Nama Pelanggan
          </label>{" "}
          <input
            type="text"
            placeholder="search"
            value={filterName}
            onChange={(e) => setFilterName(e.target.value)}
            className="w-full px-4 py-2 border-2 border-slate-200 text-slate-900 text-sm font-semibold focus:outline-none focus:border-red-600 transition-all"
          />{" "}
        </div>{" "}
        <div className="flex-1">
          {" "}
          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.15em] mb-1.5">
            Jenis Transaksi
          </label>{" "}
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="w-full px-4 py-2 border-2 border-slate-200 text-slate-900 text-sm font-semibold focus:outline-none focus:border-red-600 transition-all"
          >
            {" "}
            <option value="all">Semua Jenis</option>{" "}
            <option value="service">Service & Perbaikan</option>{" "}
            <option value="penjualan">Penjualan Barang</option>{" "}
          </select>{" "}
        </div>{" "}
        <div className="flex-1">
          {" "}
          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.15em] mb-1.5">
            Tanggal
          </label>{" "}
          <input
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            className="w-full px-4 py-2 border-2 border-slate-200 text-slate-900 text-sm font-semibold focus:outline-none focus:border-red-600 transition-all"
          />{" "}
        </div>{" "}
        <div className="flex items-end">
          {" "}
          <button
            onClick={() => {
              setFilterName("");
              setFilterType("all");
              setFilterDate("");
            }}
            className="w-full sm:w-auto px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 text-sm font-bold uppercase tracking-wider transition-all h-[42px]"
          >
            {" "}
            Reset Filter{" "}
          </button>{" "}
        </div>{" "}
      </div>{" "}
      <div>
        <div className="rounded bg-white ring-1 ring-slate-200 shadow-sm overflow-hidden border-0">
          <div className="overflow-x-auto">
          <table className="w-full ">
            <thead className="bg-red-600 ">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-white uppercase tracking-wider text-left">
                  Tanggal & ID
                </th>
                <th className="px-6 py-4 text-xs font-bold text-white uppercase tracking-wider text-left">
                  Pelanggan
                </th>
                <th className="px-6 py-4 text-xs font-bold text-white uppercase tracking-wider text-left">
                  Kendaraan
                </th>
                <th className="px-6 py-4 text-xs font-bold text-white uppercase tracking-wider text-left">
                  Barang Terpakai
                </th>
                <th className="px-6 py-4 text-xs font-bold text-white uppercase tracking-wider text-right">
                  Total Biaya
                </th>
                <th className="px-6 py-4 text-xs font-bold text-white uppercase tracking-wider text-left">
                  Status
                </th>
              </tr>{" "}
            </thead>{" "}
            <tbody className="bg-white divide-y divide-slate-100">
              {" "}
              {paginatedData.length > 0 ? (
                paginatedData.map((trx) => (
                  <tr
                    key={trx.id}
                    className="even:bg-slate-50 hover:bg-slate-100 transition-colors group"
                  >
                    {" "}
                    <td className="px-6 py-3 whitespace-nowrap">
                      {" "}
                      <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                        {" "}
                        <Calendar className="w-4 h-4 text-slate-400" />{" "}
                        {new Date(trx.tanggal).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}{" "}
                      </div>{" "}
                      <div className="text-xs text-slate-500 mt-1 font-medium">
                        {trx.id}
                      </div>{" "}
                    </td>{" "}
                    <td className="px-6 py-3 whitespace-nowrap">
                      {" "}
                      <div className="text-sm font-bold text-slate-900">
                        {trx.pelanggan}
                      </div>{" "}
                      <div className="text-xs text-slate-500 mt-1 uppercase">
                        {trx.jenisTransaksi}
                      </div>{" "}
                    </td>{" "}
                    <td className="px-6 py-3 whitespace-nowrap">
                      {" "}
                      <div className="text-sm font-medium text-slate-700">
                        {trx.kendaraan}
                      </div>{" "}
                      <div
                        className="text-xs text-slate-500 mt-1 truncate max-w-[150px]"
                        title={trx.keluhan}
                      >
                        {trx.keluhan !== "-" ? trx.keluhan : ""}
                      </div>{" "}
                    </td>{" "}
                    <td className="px-6 py-3">
                      {" "}
                      <div className="text-sm text-slate-600 font-medium">
                        {" "}
                        {trx.bahanTerpakai?.length > 0 ? (
                          <ul className="list-disc list-inside">
                            {" "}
                            {trx.bahanTerpakai.map((b, i) => (
                              <li
                                key={i}
                                className="text-xs truncate max-w-[150px]"
                              >
                                {b.nama} (x{b.qty})
                              </li>
                            ))}{" "}
                          </ul>
                        ) : (
                          <span className="text-xs text-slate-400 italic">
                            Tanpa barang
                          </span>
                        )}{" "}
                      </div>{" "}
                    </td>{" "}
                    <td className="px-6 py-3 whitespace-nowrap text-right text-sm font-bold text-slate-900">
                      {" "}
                      Rp {trx.totalBiaya?.toLocaleString("id-ID")}{" "}
                    </td>{" "}
                    <td className="px-6 py-3 whitespace-nowrap">
                      {" "}
                      {trx.statusPembayaran === "Lunas" ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                          {" "}
                          <CheckCircle2 className="w-3.5 h-3.5" /> Lunas{" "}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-700 border border-amber-200 text-xs font-bold">
                          {" "}
                          Belum Dibayar{" "}
                        </span>
                      )}{" "}
                    </td>{" "}
                  </tr>
                ))
              ) : (
                <tr>
                  {" "}
                  <td
                    colSpan={6}
                    className="px-6 py-16 text-center"
                  >
                    {" "}
                    <div className="w-16 h-16 bg-slate-50 flex items-center justify-center mx-auto mb-4">
                      {" "}
                      <Receipt className="w-8 h-8 text-slate-300" />{" "}
                    </div>{" "}
                    <p className="text-slate-500 font-medium">
                      Belum ada riwayat transaksi.
                    </p>{" "}
                  </td>{" "}
                </tr>
              )}{" "}
            </tbody>{" "}
          </table>{" "}
        </div>{" "}
      </div>{" "}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
        totalItems={filteredTransactions.length}
        itemsPerPage={itemsPerPage}
        onItemsPerPageChange={setItemsPerPage}
      />{" "}
    </div>{" "}
      {/* Modal Pembayaran */}{" "}
      {payingTrx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {" "}
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            onClick={handleCloseBayar}
          />{" "}
          <div className="relative bg-white w-full max-w-md shadow-2xl overflow-hidden">
            {" "}
            <div className="bg-[#0a0a0a] px-6 py-5 flex items-center justify-between">
              {" "}
              <div className="flex items-center gap-3">
                {" "}
                <div className="w-8 h-8 bg-red-600 flex items-center justify-center">
                  {" "}
                  <Wallet className="w-4 h-4 text-white" />{" "}
                </div>{" "}
                <h3 className="text-white font-black text-base uppercase tracking-wider">
                  Catat Pembayaran
                </h3>{" "}
              </div>{" "}
              <button
                onClick={handleCloseBayar}
                className="rounded text-slate-500 hover:text-white transition-colors p-1"
              >
                {" "}
                <X className="w-5 h-5" />{" "}
              </button>{" "}
            </div>{" "}
            <form onSubmit={handleConfirmBayar} className="p-6 space-y-4">
              {" "}
              <div className="rounded bg-slate-50 border-2 border-slate-200 p-4">
                {" "}
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.15em] mb-1">
                  {payingTrx.id}
                </p>{" "}
                <p className="text-sm font-bold text-slate-900">
                  {payingTrx.pelanggan}
                </p>{" "}
                <p className="text-2xl font-black text-red-600 mt-2">
                  Rp {payingTrx.totalBiaya?.toLocaleString("id-ID")}
                </p>{" "}
              </div>{" "}
              <div>
                {" "}
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.15em] mb-1.5">
                  Metode Pembayaran
                </label>{" "}
                <select
                  value={metode}
                  onChange={(e) => setMetode(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-slate-200 text-slate-900 text-sm font-semibold focus:outline-none focus:border-red-600 transition-all bg-white"
                >
                  {" "}
                  <option value="CASH">Tunai</option>{" "}
                  <option value="TRANSFER">Transfer Bank</option>{" "}
                </select>{" "}
              </div>{" "}
              <div className="flex gap-3 pt-2">
                {" "}
                <button
                  type="button"
                  onClick={handleCloseBayar}
                  className="rounded flex-1 py-3 border-2 border-slate-200 text-slate-700 font-black text-sm uppercase tracking-wider hover:bg-slate-50 transition-colors"
                >
                  {" "}
                  Batal{" "}
                </button>{" "}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded flex-1 py-3 bg-red-600 hover:bg-red-700 text-white font-black text-sm uppercase tracking-wider transition-colors disabled:opacity-60"
                >
                  {" "}
                  {isSubmitting ? "Memproses..." : "Konfirmasi Bayar"}{" "}
                </button>{" "}
              </div>{" "}
            </form>{" "}
          </div>{" "}
        </div>
      )}{" "}
    </div>
  );
}
