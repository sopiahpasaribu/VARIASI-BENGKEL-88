import { useStore } from "../store/useStore";
import {
  DollarSign,
  Wrench,
  ShoppingBag,
  TrendingUp,
  Calendar,
} from "lucide-react";
export default function LaporanPendapatan() {
  const transactions = useStore((state) => state.transactions) || []; // Hitung total pendapatan
  const totalJasa = transactions.reduce(
    (sum, trx) => sum + (trx.jasaMekanik || 0),
    0,
  );
  const totalSparepart = transactions.reduce(
    (sum, trx) => sum + (trx.totalHargaBahan || 0),
    0,
  );
  const totalPendapatan = totalJasa + totalSparepart;
  return (
    <div className="space-y-6">
      {" "}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight uppercase">
            Laporan Pendapatan
          </h1>
          <p className="text-slate-500 mt-1 text-sm font-medium">
            Ringkasan pendapatan dari jasa mekanik dan penjualan sparepart.
          </p>
        </div>
      </div>
      {/* Summary Cards */}{" "}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {" "}
        <div className="bg-slate-900 p-6 md:p-8 shadow-lg shadow-slate-900/20 text-white relative overflow-hidden group">
          <div className="absolute -right-6 -top-6 w-32 h-32 bg-white/5 blur-2xl group-hover:bg-white/10 transition-colors"></div>
          <div className="flex items-center gap-5 relative z-10">
            <div className="rounded w-14 h-14 bg-white/10 backdrop-blur-sm flex items-center justify-center border border-white/10 shadow-inner">
              <TrendingUp className="w-7 h-7 text-white" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-400 mb-1">
                Total Pendapatan
              </p>
              <p className="text-3xl font-bold">
                Rp {totalPendapatan.toLocaleString("id-ID")}
              </p>
            </div>
          </div>
        </div>
        <div className="rounded bg-white p-6 md:p-8 border border-slate-200 shadow-sm flex items-center gap-5 group hover:border-red-200 transition-colors">
          <div className="w-14 h-14 bg-red-50 flex items-center justify-center group-hover:scale-110 transition-transform">
            {" "}
            <Wrench className="w-7 h-7 text-red-600" />{" "}
          </div>{" "}
          <div>
            {" "}
            <p className="text-sm font-bold text-slate-500 mb-1">
              Pendapatan Jasa
            </p>{" "}
            <p className="text-2xl font-bold text-slate-900">
              Rp {totalJasa.toLocaleString("id-ID")}
            </p>{" "}
          </div>{" "}
        </div>{" "}
        <div className="rounded bg-white p-6 md:p-8 border border-slate-200 shadow-sm flex items-center gap-5 group hover:border-yellow-200 transition-colors">
          {" "}
          <div className="w-14 h-14 bg-yellow-50 flex items-center justify-center group-hover:scale-110 transition-transform">
            {" "}
            <ShoppingBag className="w-7 h-7 text-yellow-600" />{" "}
          </div>{" "}
          <div>
            {" "}
            <p className="text-sm font-bold text-slate-500 mb-1">
              Pendapatan Sparepart
            </p>{" "}
            <p className="text-2xl font-bold text-slate-900">
              Rp {totalSparepart.toLocaleString("id-ID")}
            </p>{" "}
          </div>{" "}
        </div>{" "}
      </div>{" "}
      {/* Rincian Transaksi */}{" "}
      <div className="rounded bg-white ring-1 ring-slate-200 shadow-sm overflow-hidden border-0">
        {" "}
        <div className="rounded px-6 py-5 border-b border-slate-100">
          {" "}
          <h2 className="text-lg font-bold text-slate-900">
            Rincian Pendapatan Transaksi
          </h2>{" "}
        </div>{" "}
        <div className="overflow-x-auto">
          {" "}
          <table className="w-full ">
            {" "}
            <thead className="bg-red-600 ">
              {" "}
              <tr>
                {" "}
                <th className="px-6 py-4 text-xs font-bold text-white uppercase tracking-wider text-left">
                  Tanggal & ID
                </th>{" "}
                <th className="px-6 py-4 text-xs font-bold text-white uppercase tracking-wider text-left">
                  Tipe
                </th>{" "}
                <th className="px-6 py-4 text-xs font-bold text-white uppercase tracking-wider text-right">
                  Jasa Mekanik
                </th>{" "}
                <th className="px-6 py-4 text-xs font-bold text-white uppercase tracking-wider text-right">
                  Sparepart
                </th>{" "}
                <th className="px-6 py-4 text-xs font-bold text-white uppercase tracking-wider text-right">
                  Total
                </th>{" "}
              </tr>{" "}
            </thead>{" "}
            <tbody className="bg-white divide-y divide-slate-100">
              {" "}
              {transactions.length > 0 ? (
                transactions.map((trx) => (
                  <tr
                    key={trx.id}
                    className="hover:bg-slate-50/80 transition-colors group"
                  >
                    {" "}
                    <td className="px-6 py-4 whitespace-nowrap">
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
                    <td className="px-6 py-4 whitespace-nowrap">
                      {" "}
                      {trx.jenisTransaksi === "service" ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-red-50 text-red-700">
                          {" "}
                          <Wrench className="w-3.5 h-3.5" /> Service{" "}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-yellow-50 text-yellow-700">
                          {" "}
                          <ShoppingBag className="w-3.5 h-3.5" /> Penjualan{" "}
                        </span>
                      )}{" "}
                    </td>{" "}
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium text-slate-600">
                      {" "}
                      Rp {(trx.jasaMekanik || 0).toLocaleString("id-ID")}{" "}
                    </td>{" "}
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium text-slate-600">
                      {" "}
                      Rp{" "}
                      {(trx.totalHargaBahan || 0).toLocaleString("id-ID")}{" "}
                    </td>{" "}
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-bold text-slate-900">
                      {" "}
                      Rp {(trx.totalBiaya || 0).toLocaleString("id-ID")}{" "}
                    </td>{" "}
                  </tr>
                ))
              ) : (
                <tr>
                  {" "}
                  <td colSpan="5" className="px-6 py-16 text-center">
                    {" "}
                    <div className="w-16 h-16 bg-slate-50 flex items-center justify-center mx-auto mb-4">
                      {" "}
                      <DollarSign className="w-8 h-8 text-slate-300" />{" "}
                    </div>{" "}
                    <p className="text-slate-500 font-medium">
                      Belum ada data pendapatan.
                    </p>{" "}
                  </td>{" "}
                </tr>
              )}{" "}
            </tbody>{" "}
          </table>{" "}
        </div>{" "}
      </div>{" "}
    </div>
  );
}
