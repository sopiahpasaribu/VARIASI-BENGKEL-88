import { Outlet } from "react-router-dom";
import { Wrench, Zap, Shield, Award } from "lucide-react";
export default function AuthLayout() {
  return (
    <div className="min-h-screen flex font-sans overflow-hidden">
      {" "}
      {/* Left Panel - White + Red Accent */}{" "}
      <div className="rounded hidden lg:flex lg:w-1/2 relative bg-white flex-col overflow-hidden border-r border-slate-100">
        {" "}
        {/* Red top bar */}{" "}
        <div className="absolute top-0 left-0 right-0 h-1 bg-red-600 z-10" />{" "}
        {/* Background decoration */}{" "}
        <div className="absolute inset-0">
          {" "}
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-red-50 -translate-y-1/3 translate-x-1/3 opacity-70" />{" "}
          <div className="absolute bottom-0 left-0 w-[350px] h-[350px] bg-slate-50 translate-y-1/3 -translate-x-1/3" />{" "}
          {/* Subtle grid */}{" "}
          <div
            className="absolute inset-0 opacity-[0.025]"
            style={{
              backgroundImage:
                "linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)",
              backgroundSize: "50px 50px",
            }}
          />{" "}
          {/* Right red accent stripe */}{" "}
          <div className="absolute top-0 right-0 w-1 h-full bg-red-600/20" />{" "}
        </div>{" "}
        <div className="relative z-10 flex flex-col h-full p-14">
          {" "}
          {/* Logo */} 
          <div className="flex items-center gap-4 mb-auto">
            <img src="/logo.png" alt="Motor 88 Logo" className="h-20 w-auto object-contain drop-shadow-md" />
            <div>
              <span className="font-black text-2xl tracking-widest uppercase bg-gradient-to-r from-red-600 to-slate-950 bg-clip-text text-transparent">
                BENGKEL VARIASI<br />MOTOR 88
              </span>
              <div className="h-0.5 w-full bg-red-600 mt-1" />
            </div>
          </div> {" "}
          {/* Main headline */}{" "}
          <div className="my-auto">
            {" "}

            <h1 className="text-6xl xl:text-7xl font-black text-slate-900 leading-none tracking-tighter mb-6">
              {" "}
              KELOLA
              <br /> <span className="text-red-600">BENGKEL</span>
              <br /> LEBIH
              <br /> EFISIEN{" "}
            </h1>{" "}
            <p className="text-slate-500 text-lg font-medium max-w-sm leading-relaxed">
              {" "}
              Platform manajemen bengkel modern — service, spare part, laporan,
              semua dalam satu sistem.{" "}
            </p>{" "}
          </div>{" "}
          {/* Feature list */}{" "}
          <div className="mt-auto space-y-4">
            {" "}
            {[
              { icon: Zap, text: "Transaksi service & penjualan cepat" },
              { icon: Shield, text: "Manajemen stok barang real-time" },
              { icon: Award, text: "Laporan pendapatan terperinci" },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-4 group">
                {" "}
                <div className="rounded w-9 h-9 bg-white border border-slate-200 shadow-sm flex items-center justify-center flex-shrink-0 group-hover:bg-red-50 group-hover:border-red-200 transition-all">
                  {" "}
                  <Icon className="w-4 h-4 text-red-500" />{" "}
                </div>{" "}
                <span className="text-slate-600 text-sm font-semibold">
                  {text}
                </span>{" "}
              </div>
            ))}{" "}
          </div>{" "}
        </div>{" "}
      </div>{" "}
      {/* Right Panel - Login Form */}{" "}
      <div className="flex-1 flex items-center justify-center bg-[#f8f9fc] p-8 lg:p-16 relative">
        {" "}
        {/* Top red bar */}{" "}
        <div className="absolute top-0 left-0 right-0 h-1 bg-red-600" />{" "}
        <div className="w-full max-w-sm">
          {" "}
          {/* Mobile logo */} 
          <div className="lg:hidden flex items-center gap-3 mb-10">
            <img src="/logo.png" alt="Motor 88 Logo" className="h-16 w-auto object-contain drop-shadow-md" />
            <span className="font-black text-xl tracking-widest uppercase bg-gradient-to-r from-red-600 to-slate-950 bg-clip-text text-transparent">
              BENGKEL VARIASI<br />MOTOR 88
            </span>
          </div> {" "}
          {/* Form header */}{" "}
          <div className="mb-10">
            {" "}
            <h2 className="text-3xl font-black text-slate-900 tracking-tight">
              Selamat Datang
            </h2>{" "}
            <p className="text-slate-500 mt-2 font-medium">
              Masuk ke sistem manajemen
            </p>{" "}
            <div className="w-12 h-1 bg-red-600 mt-4" />{" "}
          </div>{" "}
          <div className="rounded bg-white border border-slate-200 shadow-sm p-8">
            {" "}
            <Outlet />{" "}
          </div>{" "}
        </div>{" "}
      </div>{" "}
    </div>
  );
}
