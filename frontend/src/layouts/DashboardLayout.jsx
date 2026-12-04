import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useStore } from "../store/useStore";
import {
  LayoutDashboard,
  Package,
  Wrench,
  LogOut,
  UserCircle,
  Receipt,
  ShoppingCart,
  History,
  BarChart3,
  PackagePlus,
  ChevronRight,
} from "lucide-react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
function cn(...inputs) {
  return twMerge(clsx(inputs));
}
const menuGroups = [
  {
    label: "UTAMA",
    items: [{ path: "/dashboard", name: "Dashboard", icon: LayoutDashboard }],
  },
  {
    label: "INVENTARIS",
    adminOnly: true,
    items: [
      { path: "/master-bahan", name: "Master Barang", icon: Package },
      { path: "/stok-masuk", name: "Stok Masuk (Supplier)", icon: PackagePlus },
    ],
  },
  {
    label: "TRANSAKSI",
    items: [
      {
        path: "/transaksi",
        name: "Service & Perbaikan",
        icon: Wrench,
        adminOnly: true,
      },
      {
        path: "/penjualan",
        name: "Penjualan Barang",
        icon: ShoppingCart,
        adminOnly: true,
      },
      { path: "/riwayat-transaksi", name: "Riwayat Transaksi", icon: History },
    ],
  },
  {
    label: "LAPORAN",
    items: [{ path: "/laporan", name: "Kelola Laporan", icon: BarChart3 }],
  },
];
export default function DashboardLayout() {
  const logout = useStore((state) => state.logout);
  const user = useStore((state) => state.user);
  const fetchBarang = useStore((state) => state.fetchBarang);
  const fetchTransactions = useStore((state) => state.fetchTransactions);
  const fetchMaterialLogs = useStore((state) => state.fetchMaterialLogs);
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const isAdmin = user?.role === "ADMIN"; // Pemilik hanya boleh melihat menu yang tidak ditandai adminOnly
  const visibleMenuGroups = menuGroups
    .filter((group) => isAdmin || !group.adminOnly)
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => isAdmin || !item.adminOnly),
    }))
    .filter((group) => group.items.length > 0);
  useEffect(() => {
    fetchBarang();
    fetchTransactions();
    fetchMaterialLogs();
  }, [fetchBarang, fetchTransactions, fetchMaterialLogs]);
  const handleLogout = () => {
    localStorage.removeItem("bengkel_auth");
    logout();
    navigate("/login");
  };

  const currentDate = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).toUpperCase();

  return (
    <div className="flex flex-col h-screen overflow-hidden font-sans bg-[#f5f6fa]">
      {/* Top Navbar */}
      <header className="rounded h-16 bg-white border-b border-slate-200 flex items-center justify-between pr-6 flex-shrink-0 relative shadow-sm z-10">
        {/* Top red accent line */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-red-600" />
        
        {/* Logo */}
        <div 
          className={cn(
            "flex items-center h-full transition-all duration-300", 
            isSidebarOpen ? "w-[260px] pl-3" : "w-[80px] justify-center"
          )}
        >
          <div className="flex items-center gap-3">
            <img 
              src="/logo.png" 
              alt="Motor 88 Logo" 
              className="h-14 w-auto object-contain flex-shrink-0 relative z-20 drop-shadow-md" 
            />
            {isSidebarOpen && (
              <h1 className="font-black text-sm tracking-wide uppercase leading-tight whitespace-nowrap bg-gradient-to-r from-red-600 to-slate-950 bg-clip-text text-transparent">
                Bengkel Variasi <br /> Motor 88
              </h1>
            )}
          </div>
        </div>

        {/* Center Date */}
        <div className="absolute left-1/2 -translate-x-1/2 hidden md:block">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            {currentDate}
          </span>
        </div>

        {/* Right Side Info */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block min-w-0">
              <p className="text-slate-900 text-sm font-bold truncate">
                {user?.username || "Pengguna"}
              </p>
              <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider truncate">
                {isAdmin ? "Administrator" : "Pemilik"}
              </p>
            </div>
            <div className="w-9 h-9 bg-red-50 flex items-center justify-center flex-shrink-0">
              <UserCircle className="w-5 h-5 text-red-600" />
            </div>
          </div>
        </div>
      </header>

      {/* Bottom Area */}
      <div className="flex flex-1 overflow-hidden relative">
        {/* Sidebar */}
        <aside 
          className={cn(
            "bg-white border-r border-slate-200 flex flex-col flex-shrink-0 transition-all duration-300 relative",
            isSidebarOpen ? "w-[260px]" : "w-[80px]"
          )}
        >
          {/* Toggle Button */}
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="absolute -right-[16px] top-6 w-[16px] h-[36px] bg-white border-y border-r border-slate-200 rounded-r-md shadow-[2px_0_4px_rgba(0,0,0,0.06)] flex items-center justify-center text-blue-600 hover:bg-slate-50 z-50 cursor-pointer outline-none"
          >
            <ChevronRight className={cn("w-3.5 h-3.5 transition-transform duration-300", isSidebarOpen ? "rotate-180" : "rotate-0")} />
          </button>

          <nav className="flex-1 overflow-y-auto py-6 px-3">
            {visibleMenuGroups.map((group) => (
              <div key={group.label} className="mb-6">
                {isSidebarOpen ? (
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-3 mb-3">
                    {group.label}
                  </p>
                ) : (
                  <div className="h-4" />
                )}
                <div className="space-y-1">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.path}
                        to={item.path}
                        title={!isSidebarOpen ? item.name : undefined}
                        className={({ isActive }) =>
                          cn(
                            "rounded flex items-center gap-3 py-2.5 text-sm font-semibold transition-all duration-150 relative group",
                            isSidebarOpen ? "px-3" : "justify-center px-0",
                            isActive
                              ? "bg-red-600 text-white"
                              : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                          )
                        }
                      >
                        {({ isActive }) => (
                          <>
                            <Icon
                              className={cn(
                                "w-4 h-4 flex-shrink-0",
                                isActive
                                  ? "text-white"
                                  : "text-slate-400 group-hover:text-slate-700"
                              )}
                            />
                            {isSidebarOpen && <span className="flex-1">{item.name}</span>}
                            {isSidebarOpen && isActive && (
                              <ChevronRight className="w-3 h-3 text-white/60" />
                            )}
                          </>
                        )}
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
          
          <div className="rounded p-3 border-t border-slate-100">
            <button
              onClick={handleLogout}
              title={!isSidebarOpen ? "Keluar" : undefined}
              className={cn(
                "flex items-center gap-2.5 w-full py-2.5 text-slate-500 hover:bg-red-50 hover:text-red-600 text-sm font-semibold transition-all duration-150 group border border-transparent hover:border-red-100",
                isSidebarOpen ? "px-3" : "justify-center px-0"
              )}
            >
              <LogOut className="w-4 h-4 flex-shrink-0" />
              {isSidebarOpen && <span>Keluar</span>}
            </button>
          </div>
        </aside>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto">
          <div className="p-4 md:p-8">
            <div className="max-w-7xl mx-auto">
              <Outlet />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
