import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { notify } from '../lib/notify';

export const useStore = create(
  persist(
    (set, get) => ({
      // --- AUTH STATE ---
      isAuthenticated: false,
      token: null,
      user: null,
      // Update login untuk menerima token (dari respon backend)
      login: (token, user) => set({ isAuthenticated: true, token, user }),
      logout: () => set({ isAuthenticated: false, token: null, user: null }),

      // Helper untuk mendapatkan header dengan token Authorization
      getAuthHeaders: () => {
        const token = get().token;
        return {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        };
      },

      // --- MATERIAL LOGS STATE ---
      materialLogs: [],

      // Ambil riwayat keluar-masuk barang dari backend
      fetchMaterialLogs: async () => {
        try {
          const res = await fetch('/api/barang/logs/history', { headers: get().getAuthHeaders() });
          const json = await res.json();
          if (json.success) {
            const materialLogs = (json.data || []).map(l => ({
              id: l.id,
              nama: l.Barang?.nama || 'Barang',
              qty: l.qty,
              type: l.type,
              hargaBeli: Number(l.harga_beli) || 0,
              hargaJual: Number(l.Barang?.harga) || 0,
              keterangan: l.keterangan,
              tanggal: l.tanggal
            }));
            set({ materialLogs });
          }
        } catch (error) {
          console.error("Error fetching material logs:", error);
        }
      },

      // --- SPAREPART STATE ---
      spareparts: [],
      
      // Ambil data barang dari backend
      fetchBarang: async () => {
        try {
          const res = await fetch('/api/barang', { headers: get().getAuthHeaders() });
          const json = await res.json();
          if (json.success) {
            // Kolom DECIMAL (harga) dikembalikan Sequelize/Postgres sebagai string,
            // dikonversi ke number agar perhitungan & format Rupiah berjalan benar.
            const spareparts = json.data.map(b => ({ ...b, harga: Number(b.harga) || 0 }));
            set({ spareparts });
          }
        } catch (error) {
          console.error("Error fetching barang:", error);
        }
      },

      addSparepart: async (item) => {
        try {
          const res = await fetch('/api/barang', {
            method: 'POST',
            headers: get().getAuthHeaders(),
            body: JSON.stringify(item)
          });
          const json = await res.json();
          if (res.ok && json.success) {
            await get().fetchBarang(); // Refresh data
            notify.success("Data berhasil ditambahkan!");
          } else {
            notify.error(json.message || "Gagal menambahkan barang");
          }
        } catch (error) {
          console.error("Error adding barang:", error);
          notify.error("Terjadi kesalahan jaringan");
        }
      },

      updateSparepart: async (id, updatedItem) => {
        try {
          const res = await fetch(`/api/barang/${id}`, {
            method: 'PUT',
            headers: get().getAuthHeaders(),
            body: JSON.stringify(updatedItem)
          });
          const json = await res.json();
          if (res.ok && json.success) {
            get().fetchBarang();
            notify.success("Data berhasil diupdate!");
          } else {
            notify.error(json.message || "Gagal mengupdate barang");
          }
        } catch (error) {
          console.error("Error updating barang:", error);
          notify.error("Terjadi kesalahan jaringan");
        }
      },

      deleteSparepart: async (id) => {
        try {
          const res = await fetch(`/api/barang/${id}`, {
            method: 'DELETE',
            headers: get().getAuthHeaders()
          });
          const json = await res.json();
          if (res.ok && json.success) {
            get().fetchBarang();
            notify.success("Data berhasil dihapus!");
          } else {
            notify.error(json.message || "Gagal menghapus barang");
          }
        } catch (error) {
          console.error("Error deleting barang:", error);
          notify.error("Terjadi kesalahan jaringan");
        }
      },

      addStokMasuk: async (data) => {
        try {
          const payload = {
            id_barang: data.sparepartId,
            jumlah: data.qty,
            hargaBeli: data.hargaBeli,
            hargaJualBaru: data.hargaJualBaru,
            keterangan: data.keterangan || `Pasokan dari ${data.supplier || 'Supplier'}`,
            ...data
          };
          const res = await fetch('/api/pemasokan', {
            method: 'POST',
            headers: get().getAuthHeaders(),
            body: JSON.stringify(payload)
          });
          const json = await res.json();
          if (res.ok && json.success) {
            get().fetchBarang(); // Refresh stok
            get().fetchPemasokans(); // Refresh logs to show new incoming stock
            notify.success("Data pasokan berhasil ditambahkan!");
            return true;
          } else {
            return { error: json.message || "Gagal menambahkan pasokan" };
          }
        } catch (error) {
          console.error("Error adding pemasokan:", error);
          return { error: "Terjadi kesalahan jaringan" };
        }
      },

      updateStokMasuk: async (id, data) => {
        try {
          const payload = {
            qty: data.qty,
            hargaBeli: data.hargaBeli,
            hargaJualBaru: data.hargaJualBaru,
            supplier: data.supplier,
            keterangan: data.keterangan || `Pasokan dari ${data.supplier || 'Supplier'}`
          };
          const res = await fetch(`/api/pemasokan/${id}`, {
            method: 'PUT',
            headers: get().getAuthHeaders(),
            body: JSON.stringify(payload)
          });
          const json = await res.json();
          if (res.ok && json.success) {
            get().fetchBarang(); 
            get().fetchPemasokans();
            notify.success("Data pasokan berhasil diupdate!");
            return true;
          } else {
            return { error: json.message || "Gagal mengupdate pasokan" };
          }
        } catch (error) {
          console.error("Error updating pemasokan:", error);
          return { error: "Terjadi kesalahan jaringan" };
        }
      },

      deleteStokMasuk: async (id) => {
        try {
          const res = await fetch(`/api/pemasokan/${id}`, {
            method: 'DELETE',
            headers: get().getAuthHeaders()
          });
          const json = await res.json();
          if (res.ok && json.success) {
            get().fetchBarang();
            get().fetchPemasokans();
            notify.success("Data pasokan berhasil dihapus!");
            return true;
          } else {
            notify.error(json.message || "Gagal menghapus pasokan");
            return false;
          }
        } catch (error) {
          console.error("Error deleting pemasokan:", error);
          notify.error("Terjadi kesalahan jaringan");
          return false;
        }
      },

      pemasokans: [],

      fetchPemasokans: async () => {
        try {
          const res = await fetch('/api/pemasokan', { headers: get().getAuthHeaders() });
          const json = await res.json();
          if (json.success) {
            const pemasokans = (json.data || []).map(p => {
              const detail = p.DetailPemasokans && p.DetailPemasokans.length > 0 ? p.DetailPemasokans[0] : null;
              return {
                id: p.id,
                supplier: p.supplier || '-',
                keterangan: p.keterangan || '-',
                tanggal: p.tanggal,
                sparepartId: detail ? detail.id_barang : null,
                nama: detail?.Barang?.nama || 'Barang',
                qty: detail ? detail.qty : 0,
                hargaBeli: detail ? Number(detail.harga_beli) || 0 : 0,
                hargaJual: detail?.Barang ? Number(detail.Barang.harga) || 0 : 0,
              };
            });
            set({ pemasokans });
          }
        } catch (error) {
          console.error("Error fetching pemasokan:", error);
        }
      },

      // --- TRANSACTION STATE ---
      transactions: [],

      fetchTransactions: async () => {
        try {
          const res = await fetch('/api/transaksi/history', { headers: get().getAuthHeaders() });
          const json = await res.json();
          if (json.success) {
            // Backend mengembalikan object { services: [...], penjualan: [...] }
            // dengan relasi bersarang (Pelanggan, Motor, DetailServiceBarang/DetailPenjualan -> Barang).
            // Frontend mengekspektasikan array datar (flat array) dengan field tertentu.
            const services = (json.data.services || []).map(s => ({
              id: s.id,
              jenisTransaksi: 'service',
              pelanggan: s.Pelanggan?.nama || '-',
              kendaraan: s.Pelanggan?.jenis_kendaraan || '-',
              keluhan: s.keluhan || '-',
              jasaMekanik: Number(s.total_biaya_jasa) || 0,
              totalHargaBahan: Number(s.total_harga_barang) || 0,
              totalBiaya: Number(s.total_keseluruhan) || 0,
              tanggal: s.tanggal || s.createdAt,
              statusPembayaran: s.Pembayaran ? 'Lunas' : 'Belum Dibayar',
              pembayaran: s.Pembayaran ? {
                jumlah_bayar: Number(s.Pembayaran.jumlah_bayar) || 0,
                metode_pembayaran: s.Pembayaran.metode_pembayaran,
                tanggal: s.Pembayaran.tanggal
              } : null,
              bahanTerpakai: (s.DetailServiceBarangs || []).map(d => ({
                id: d.id_barang,
                nama: d.Barang?.nama || 'Barang',
                qty: d.qty,
                harga: Number(d.harga_satuan) || 0
              }))
            }));

            const penjualan = (json.data.penjualan || []).map(p => ({
              id: p.id,
              jenisTransaksi: 'penjualan',
              pelanggan: p.Pelanggan?.nama || 'Pelanggan Umum',
              kendaraan: '-',
              keluhan: '-',
              jasaMekanik: 0,
              totalHargaBahan: Number(p.total_harga) || 0,
              totalBiaya: Number(p.total_harga) || 0,
              tanggal: p.tanggal || p.createdAt,
              statusPembayaran: p.Pembayaran ? 'Lunas' : 'Belum Dibayar',
              pembayaran: p.Pembayaran ? {
                jumlah_bayar: Number(p.Pembayaran.jumlah_bayar) || 0,
                metode_pembayaran: p.Pembayaran.metode_pembayaran,
                tanggal: p.Pembayaran.tanggal
              } : null,
              bahanTerpakai: (p.DetailPenjualans || []).map(d => ({
                id: d.id_barang,
                nama: d.Barang?.nama || 'Barang',
                qty: d.qty,
                harga: Number(d.harga_satuan) || 0
              }))
            }));

            // Gabungkan lalu urutkan berdasarkan tanggal terbaru
            const allTransactions = [...services, ...penjualan].sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));
            
            set({ transactions: allTransactions });
          }
        } catch (error) {
          console.error("Error fetching transactions:", error);
        }
      },

      addTransaction: async (transactionData) => {
        try {
          const endpoint = transactionData.jenisTransaksi === 'service' 
            ? '/api/transaksi/service' 
            : '/api/transaksi/penjualan';

          const res = await fetch(endpoint, {
            method: 'POST',
            headers: get().getAuthHeaders(),
            body: JSON.stringify(transactionData)
          });
          
          const json = await res.json().catch(() => null);

          if (res.ok) {
            get().fetchTransactions(); // Refresh histori
            get().fetchBarang(); // Refresh stok barang yang terpotong
            return json;
          }
          console.error("Error adding transaction:", json?.message || res.statusText);
          return { error: json?.message || res.statusText };
        } catch (error) {
          console.error("Error adding transaction:", error);
          return null;
        }
      },

      // Catat pembayaran untuk transaksi service/penjualan yang masih "Belum Dibayar"
      recordPembayaran: async ({ jenisTransaksi, idTransaksi, jumlah_bayar, metode_pembayaran }) => {
        try {
          const res = await fetch('/api/pembayaran', {
            method: 'POST',
            headers: get().getAuthHeaders(),
            body: JSON.stringify({ jenisTransaksi, idTransaksi, jumlah_bayar, metode_pembayaran })
          });
          const json = await res.json();
          if (res.ok && json.success) {
            get().fetchTransactions();
            return true;
          } else {
            notify.error(json.message || "Gagal mencatat pembayaran");
            return false;
          }
        } catch (error) {
          console.error("Error recording pembayaran:", error);
          notify.error("Terjadi kesalahan jaringan");
          return false;
        }
      },
    }),
    {
      name: 'bengkel-storage', 
      // Hanya persist state auth, sisanya (barang, dll) harus selalu di-fetch segar dari API
      partialize: (state) => ({ 
        isAuthenticated: state.isAuthenticated, 
        token: state.token, 
        user: state.user 
      }),
    }
  )
);
