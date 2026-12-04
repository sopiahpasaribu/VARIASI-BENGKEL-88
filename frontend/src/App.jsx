import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useStore } from "./store/useStore";
import AuthLayout from "./layouts/AuthLayout";
import DashboardLayout from "./layouts/DashboardLayout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import MasterBahan from "./pages/MasterBahan";
import StokMasuk from "./pages/StokMasuk";
import Transaksi from "./pages/Transaksi";
import Penjualan from "./pages/Penjualan";
import RiwayatTransaksi from "./pages/RiwayatTransaksi";
import Laporan from "./pages/Laporan";
import NotificationModal from "./components/NotificationModal";

// Proteksi route sederhana
const ProtectedRoute = ({ children }) => {
  const isAuthenticated = localStorage.getItem("bengkel_auth") === "true";
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
};

// Halaman khusus Admin: Pemilik hanya boleh melihat Dashboard, Riwayat Transaksi & Laporan
const AdminRoute = ({ children }) => {
  const user = useStore((state) => state.user);
  if (user?.role !== "ADMIN") return <Navigate to="/dashboard" replace />;
  return children;
};

function App() {
  return (
    <BrowserRouter>
      <NotificationModal />
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        {/* Auth */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
        </Route>

        {/* Protected */}
        <Route
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<Dashboard />} />
          <Route
            path="/master-bahan"
            element={
              <AdminRoute>
                <MasterBahan />
              </AdminRoute>
            }
          />
          <Route
            path="/stok-masuk"
            element={
              <AdminRoute>
                <StokMasuk />
              </AdminRoute>
            }
          />
          <Route
            path="/transaksi"
            element={
              <AdminRoute>
                <Transaksi />
              </AdminRoute>
            }
          />
          <Route
            path="/penjualan"
            element={
              <AdminRoute>
                <Penjualan />
              </AdminRoute>
            }
          />
          <Route path="/riwayat-transaksi" element={<RiwayatTransaksi />} />
          <Route path="/laporan" element={<Laporan />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
