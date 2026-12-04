import { useStore } from "../store/useStore";
import {
  Package,
  Wrench,
  CircleDollarSign,
  TrendingUp,
  ArrowUpRight,
  AlertTriangle,
  MapPin,
  User,
  Phone,
  Building2,
  Clock,
  Sparkles,
  Zap,
  Shield,
  BadgeCheck,
  Store,
  Gem,
} from "lucide-react";
export default function Dashboard() {
  const transactions = useStore((state) => state.transactions);
  const spareparts = useStore((state) => state.spareparts);
  const totalPendapatan = transactions.reduce(
    (sum, trx) => sum + trx.totalBiaya,
    0,
  );
  const totalTransaksi = transactions.length;
  const stokMenipis = spareparts.filter((sp) => sp.stok < 10);
  const serviceCount = transactions.filter(
    (t) => t.jenisTransaksi === "service",
  ).length;

  return (
    <div className="space-y-6">
      {" "}
      {/* ── Page Header ──────────────────────────────────────── */}{" "}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight uppercase flex items-center gap-3">
            Dashboard
            <span className="text-2xl text-gray-300 font-light">/</span>
            <span className="text-base font-bold text-gray-400 tracking-normal uppercase">
              Monitoring
            </span>
          </h1>
        </div>{" "}
        <div className="rounded sm:hidden flex items-center gap-2 bg-emerald-50 border border-emerald-200 px-4 py-2 shadow-sm">
          {" "}
          <span className="relative flex h-2 w-2">
            {" "}
            <span className="animate-ping absolute inline-flex h-full w-full bg-emerald-400 opacity-75" />{" "}
            <span className="relative inline-flex h-2 w-2 bg-emerald-500" />{" "}
          </span>{" "}
          <span className="text-xs font-bold text-black uppercase tracking-wider">
            Sistem Aktif
          </span>{" "}
        </div>{" "}
      </div>{" "}
      {/* ── Stats Cards ──────────────────────────────────────── */}{" "}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {" "}
        {/* Card 1: Pendapatan - MERAH dengan aksen kuning, teks putih */}{" "}
        <div className="rounded relative overflow-hidden bg-gradient-to-br from-red-700 via-red-600 to-red-800 p-6 border border-red-500/30">
          {" "}
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-yellow-500/10 to-transparent -translate-y-1/2 translate-x-1/2" />{" "}
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-black/20 to-transparent translate-y-1/2 -translate-x-1/2" />{" "}
          <div className="relative">
            {" "}
            <div className="flex items-start justify-between mb-6">
              {" "}
              <div className="rounded p-2.5 bg-black/30 backdrop-blur-sm border border-yellow-500/20">
                {" "}
                <CircleDollarSign className="w-5 h-5 text-yellow-400" />{" "}
              </div>{" "}
              <div className="rounded bg-black/30 p-1.5 border border-yellow-500/20">
                {" "}
                <ArrowUpRight className="w-3.5 h-3.5 text-yellow-400" />{" "}
              </div>{" "}
            </div>{" "}
            <p className="text-[10px] font-black text-yellow-300 uppercase tracking-[0.2em] mb-2">
              Total Pendapatan
            </p>{" "}
            <p className="text-3xl font-black text-white leading-none tracking-tight">
              {" "}
              Rp {totalPendapatan.toLocaleString("id-ID")}{" "}
            </p>{" "}
            <div className="mt-4 flex items-center gap-2">
              {" "}
              <div className="bg-yellow-500/20 p-1">
                {" "}
                <TrendingUp className="w-3 h-3 text-yellow-400" />{" "}
              </div>{" "}
              <span className="text-[10px] font-bold text-white/60">
                Semua periode
              </span>{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
        {/* Card 2: Transaksi - HITAM dengan aksen kuning, teks putih */}{" "}
        <div className="rounded relative overflow-hidden bg-black p-6 border border-yellow-500/30">
          {" "}
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-yellow-500/10 to-transparent -translate-y-1/2 translate-x-1/2" />{" "}
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-yellow-500/5 to-transparent translate-y-1/2 -translate-x-1/2" />{" "}
          <div className="relative">
            {" "}
            <div className="flex items-start justify-between mb-6">
              {" "}
              <div className="rounded p-2.5 bg-white/10 backdrop-blur-sm border border-yellow-500/20">
                {" "}
                <Wrench className="w-5 h-5 text-yellow-400" />{" "}
              </div>{" "}
              <div className="rounded bg-white/10 p-1.5 border border-yellow-500/20">
                {" "}
                <ArrowUpRight className="w-3.5 h-3.5 text-yellow-400" />{" "}
              </div>{" "}
            </div>{" "}
            <p className="text-[10px] font-black text-yellow-300 uppercase tracking-[0.2em] mb-2">
              Total Perbaikan
            </p>{" "}
            <p className="text-4xl font-black text-white leading-none tracking-tight">
              {" "}
              {totalTransaksi}{" "}
              <span className="text-lg font-bold text-yellow-300 ml-2">
                Transaksi
              </span>{" "}
            </p>{" "}
            <div className="mt-4 flex items-center gap-2">
              {" "}
              <span className="bg-white/10 px-2.5 py-0.5 text-[10px] font-bold text-yellow-300 border border-yellow-500/20">
                {" "}
                {serviceCount} service selesai{" "}
              </span>{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
        {/* Card 3: Stok Menipis - KUNING/ORANGE dengan aksen hitam, teks hitam */}{" "}
        <div
          className={`relative overflow-hidden p-6 border ${stokMenipis.length > 0 ? "bg-gradient-to-br from-yellow-500 via-yellow-400 to-orange-400 border-yellow-300/50" : "bg-gray-100 border-gray-300"} rounded`}
        >
          {" "}
          <div
            className={`absolute top-0 right-0 w-64 h-64 -translate-y-1/2 translate-x-1/2 ${stokMenipis.length > 0 ? "bg-gradient-to-br from-black/20 to-transparent" : "bg-gradient-to-br from-gray-300/40 to-transparent"}`}
          />{" "}
          <div className="absolute bottom-0 left-0 w-32 h-32 translate-y-1/2 -translate-x-1/2" />{" "}
          <div className="relative">
            {" "}
            <div className="flex items-start justify-between mb-6">
              {" "}
              <div
                className={`p-2.5 backdrop-blur-sm border ${stokMenipis.length > 0 ? "bg-black/20 border-black/20" : "bg-white border-gray-300"} rounded`}
              >
                {" "}
                {stokMenipis.length > 0 ? (
                  <AlertTriangle className="w-5 h-5 text-black" />
                ) : (
                  <Package className="w-5 h-5 text-black" />
                )}{" "}
              </div>{" "}
              <div
                className={` p-1.5 ${stokMenipis.length > 0 ? "bg-black/20" : "bg-white"}`}
              >
                {" "}
                <ArrowUpRight className={`w-3.5 h-3.5 text-black`} />{" "}
              </div>{" "}
            </div>{" "}
            <p
              className={`text-[10px] font-black uppercase tracking-[0.2em] mb-2 text-black`}
            >
              Stok Menipis
            </p>{" "}
            <p
              className={`text-4xl font-black leading-none tracking-tight text-black`}
            >
              {" "}
              {stokMenipis.length}{" "}
              <span className={`text-lg font-bold ml-2 text-black`}>
                Barang
              </span>{" "}
            </p>{" "}
            <div className="mt-4">
              {" "}
              <span className={`text-[10px] font-bold text-black`}>
                {" "}
                {stokMenipis.length > 0
                  ? `${stokMenipis.length} item stok < 10`
                  : "Stok aman"}{" "}
              </span>{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
      </div>{" "}
      {/* ── Stok Menipis Table ────────────────────────────────── */}{" "}
      {stokMenipis.length > 0 && (
        <div className="relative">
          <div className="rounded relative bg-white border border-gray-200 overflow-hidden">
            {" "}
            <div className="rounded flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gray-50">
              {" "}
              <div className="flex items-center gap-3">
                {" "}
                <div className="w-1 h-6 bg-gradient-to-b from-red-500 to-orange-400" />{" "}
                <h2 className="text-sm font-black text-black uppercase tracking-wider flex items-center gap-2">
                  {" "}
                  <AlertTriangle className="w-4 h-4 text-red-500" /> Peringatan
                  Stok{" "}
                </h2>{" "}
              </div>{" "}
              <span className="bg-yellow-100 text-black text-[10px] font-black uppercase tracking-wider px-3 py-1.5 border border-yellow-200 shadow-sm">
                {" "}
                {stokMenipis.length} Item{" "}
              </span>{" "}
            </div>{" "}
            <div className="overflow-x-auto">
              {" "}
              <table className="w-full text-sm">
                {" "}
                <thead className="bg-red-600 ">
                  {" "}
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-white uppercase tracking-wider text-left">
                      Nama Barang
                    </th>
                    <th className="px-6 py-4 text-xs font-bold text-white uppercase tracking-wider text-left">
                      Satuan
                    </th>
                    <th className="px-6 py-4 text-xs font-bold text-white uppercase tracking-wider text-right">
                      Sisa Stok
                    </th>
                  </tr>
                </thead>{" "}
                <tbody>
                  {" "}
                  {stokMenipis.map((item, i) => (
                    <tr
                      key={item.id}
                      className={`border-b border-gray-100 ${i % 2 === 0 ? "bg-white" : "bg-gray-50/30"}`}
                    >
                      {" "}
                      <td className="px-6 py-3.5 font-semibold text-black">
                        {item.nama}
                      </td>{" "}
                      <td className="px-6 py-3.5 text-black">
                        {item.satuan || "-"}
                      </td>{" "}
                      <td className="px-6 py-3.5 text-right">
                        {" "}
                        <span
                          className={`inline-flex items-center px-3 py-1 text-xs font-black ${item.stok === 0 ? "bg-red-100 text-black border border-red-200" : "bg-yellow-100 text-black border border-yellow-200"}`}
                        >
                          {" "}
                          {item.stok} {item.satuan || "pcs"}{" "}
                        </span>{" "}
                      </td>{" "}
                    </tr>
                  ))}{" "}
                </tbody>{" "}
              </table>{" "}
            </div>{" "}
          </div>{" "}
        </div>
      )}{" "}
      {/* ── Quick Info ───────────────────────────────────────── */}{" "}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {" "}
        {/* Quick Info 1 - PUTIH dengan aksen merah, teks hitam */}{" "}
        <div className="rounded relative overflow-hidden bg-white border border-gray-200 p-6">
          {" "}
          <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-br from-red-100/30 to-transparent -translate-y-1/2 translate-x-1/2" />{" "}
          <div className="relative flex items-start gap-4">
            {" "}
            <div className="rounded w-12 h-12 bg-gradient-to-br from-red-50 to-red-100 flex items-center justify-center flex-shrink-0 border border-red-200 shadow-sm">
              {" "}
              <Package className="w-5 h-5 text-red-500" />{" "}
            </div>{" "}
            <div className="flex-1">
              {" "}
              <div className="flex items-center gap-2 mb-1">
                {" "}
                <div className="w-1 h-5 bg-gradient-to-b from-red-500 to-red-600" />{" "}
                <p className="text-[10px] font-black text-black uppercase tracking-[0.15em]">
                  Total Sparepart
                </p>{" "}
              </div>{" "}
              <p className="text-3xl font-black text-black tracking-tight">
                {spareparts.length}
              </p>{" "}
              <p className="text-xs text-black font-medium mt-0.5">
                jenis barang terdaftar
              </p>{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
        {/* Quick Info 2 - HITAM dengan aksen kuning, teks putih */}{" "}
        <div className="rounded relative overflow-hidden bg-black border border-yellow-500/30 p-6">
          {" "}
          <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-br from-yellow-500/10 to-transparent -translate-y-1/2 translate-x-1/2" />{" "}
          <div className="relative flex items-start gap-4">
            {" "}
            <div className="rounded w-12 h-12 bg-yellow-500/20 flex items-center justify-center flex-shrink-0 border border-yellow-500/20 shadow-sm">
              {" "}
              <TrendingUp className="w-5 h-5 text-yellow-400" />{" "}
            </div>{" "}
            <div className="flex-1">
              {" "}
              <div className="flex items-center gap-2 mb-1">
                {" "}
                <div className="w-1 h-5 bg-gradient-to-b from-yellow-400 to-yellow-500" />{" "}
                <p className="text-[10px] font-black text-yellow-300 uppercase tracking-[0.15em]">
                  Rata-rata Transaksi
                </p>{" "}
              </div>{" "}
              <p className="text-3xl font-black text-white tracking-tight">
                {" "}
                Rp{" "}
                {totalTransaksi > 0
                  ? Math.round(totalPendapatan / totalTransaksi).toLocaleString(
                      "id-ID",
                    )
                  : "0"}{" "}
              </p>{" "}
              <p className="text-xs text-white/60 font-medium mt-0.5">
                per transaksi
              </p>{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
      </div>{" "}
      {/* ── Tailwind custom animation ── */}{" "}
      <style>{` @keyframes gradient-x { 0%, 100% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } } .animate-gradient-x { animation: gradient-x 3s ease infinite; } `}</style>{" "}
    </div>
  );
}
