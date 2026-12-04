import React, { useState, useMemo, useEffect } from "react";
import { useStore } from "../store/useStore";
import {
  Plus,
  PackagePlus,
  ArrowDownRight,
  Search,
  X,
  Truck,
  Calendar,
  Edit2,
  Trash2,
  Eye,
  Info,
} from "lucide-react";
import Pagination from "../components/Pagination";
import ExportButton from "../components/ExportButton";
import { exportStokMasukPDF, exportStokMasukExcel } from "../lib/exportUtils";
import ConfirmModal from "../components/ConfirmModal";
export default function StokMasuk() {
  const { spareparts, addStokMasuk, updateStokMasuk, deleteStokMasuk, fetchPemasokans } = useStore();
  const pemasokans = useStore((state) => state.pemasokans) || [];
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedDetailLog, setSelectedDetailLog] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [formData, setFormData] = useState({
    jenis: "IN",
    sparepartId: "",
    qty: "",
    hargaBeli: "",
    hargaJualBaru: "",
    supplier: "",
    keterangan: "",
  });
  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false); 

  const stokMasukLogs = pemasokans;
  const filteredLogs = useMemo(() => {
    return stokMasukLogs.filter(
      (log) =>
        log.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (log.keterangan || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (log.supplier || "").toLowerCase().includes(searchTerm.toLowerCase()),
    );
  }, [stokMasukLogs, searchTerm]); // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage);
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredLogs.slice(start, start + itemsPerPage);
  }, [filteredLogs, currentPage, itemsPerPage]);
  useEffect(() => {
    fetchPemasokans();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);
  
  const handleOpenModal = () => {
    setEditingId(null);
    setFormData({ jenis: "IN", sparepartId: "", qty: "", hargaBeli: "", hargaJualBaru: "", supplier: "", keterangan: "" });
    setErrorMsg("");
    setIsModalOpen(true);
  };
  
  const handleViewDetail = (log) => {
    setSelectedDetailLog(log);
    setIsDetailModalOpen(true);
  };
  
  const handleEdit = (log) => {
    setEditingId(log.id);
    setFormData({
      jenis: "IN",
      sparepartId: log.sparepartId || "",
      qty: log.qty || "",
      hargaBeli: log.hargaBeli || "",
      hargaJualBaru: log.hargaJual || "",
      supplier: log.supplier || "",
      keterangan: log.keterangan || ""
    });
    setErrorMsg("");
    setIsModalOpen(true);
  };
  
  const handleDelete = (id) => {
    setItemToDelete(id);
    setDeleteConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (itemToDelete) {
      await deleteStokMasuk(itemToDelete);
      setDeleteConfirmOpen(false);
      setItemToDelete(null);
    }
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    if (Number(formData.qty) <= 0) {
      setErrorMsg("Jumlah stok harus lebih dari 0.");
      return;
    }
    const sp = spareparts.find((s) => s.id === Number(formData.sparepartId));
    if (!sp) {
      setErrorMsg("Pilih barang yang valid.");
      return;
    }
    setIsSubmitting(true);
    let res;
    if (editingId) {
      res = await updateStokMasuk(editingId, {
        qty: Number(formData.qty),
        hargaBeli: Number(formData.hargaBeli) || 0,
        hargaJualBaru: formData.hargaJualBaru ? Number(formData.hargaJualBaru) : null,
        supplier: formData.supplier,
        keterangan: formData.keterangan
      });
    } else {
      res = await addStokMasuk({
        jenis: "IN",
        sparepartId: Number(formData.sparepartId),
        nama: sp.nama,
        qty: Number(formData.qty),
        hargaBeli: Number(formData.hargaBeli) || 0,
        hargaJualBaru: formData.hargaJualBaru ? Number(formData.hargaJualBaru) : null,
        supplier: formData.supplier,
        keterangan:
          formData.keterangan ||
          `Pasokan dari ${formData.supplier || "Supplier"}`,
      });
    }
    
    setIsSubmitting(false);
    if (res === true) {
      setIsModalOpen(false);
    } else if (res && res.error) {
      setErrorMsg(res.error);
    }
  };
  const totalMasuk = stokMasukLogs.reduce((s, l) => s + Number(l.qty || 0), 0);
  return (
    <div className="space-y-6">
      {" "}
      {/* Header */}
      <div className="mb-6">
        <p className="text-xs font-black text-red-600 uppercase tracking-[0.2em] mb-1">
          Inventaris
        </p>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight uppercase">
          Tambah Pasokan
        </h1>
        <div className="flex items-center gap-3 mt-2 text-sm font-medium text-slate-500">
          <p>
            <span className="text-slate-900 font-bold">{stokMasukLogs.length}</span> catatan riwayat
          </p>
          <span className="w-1 h-1 rounded-full bg-slate-300"></span>
          <p>
            Total Barang Masuk: <span className="text-slate-900 font-bold">{totalMasuk}</span> unit
          </p>
        </div>
      </div>
      {/* Toolbar: Search & Actions */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="search"
            className="rounded block w-full pl-10 pr-4 py-2.5 bg-slate-50 border-2 border-slate-200 text-sm font-medium text-slate-900 placeholder-slate-400 focus:outline-none focus:border-red-600 transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2 w-full md:w-auto">
          <ExportButton
            disabled={filteredLogs.length === 0}
            onExportPDF={() => exportStokMasukPDF(filteredLogs)}
            onExportExcel={() => exportStokMasukExcel(filteredLogs)}
          />
          <button
            onClick={handleOpenModal}
            className="rounded w-full md:w-auto flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 text-sm font-semibold uppercase tracking-wider transition-all active:scale-[0.98]"
          >
            <Plus className="w-4 h-4" /> Tambah Pasokan
          </button>
        </div>
      </div>
      {/* Table & Pagination */}
      <div>
        <div className="rounded bg-white ring-1 ring-slate-200 shadow-sm overflow-hidden border-0">
          {" "}
        <div className="overflow-x-auto">
          {" "}
          <table className="w-full ">
            {" "}
            <thead className="bg-red-600 ">
              {" "}
              <tr>
                {" "}
                {[
                  "Tanggal",
                  "Nama Barang",
                  "Qty",
                  "Harga Beli",
                  "Harga Jual",
                  "Total Modal",
                  "Aksi"
                ].map((h) => (
                  <th
                    key={h}
                    className={`px-6 py-4 text-xs font-bold text-white uppercase tracking-wider ${h === "Qty" || h === "Harga Beli" || h === "Harga Jual" || h === "Total Modal" || h === "Aksi" ? "text-right" : "text-left"}`}
                  >
                    {h}
                  </th>
                ))}{" "}
              </tr>{" "}
            </thead>{" "}
            <tbody className="bg-white divide-y divide-slate-50">
              {" "}
              {paginatedData.length > 0 ? (
                paginatedData.map((log) => (
                  <tr
                    key={log.id}
                    className="even:bg-slate-50 hover:bg-slate-100 transition-colors"
                  >
                    {" "}
                    <td className="px-6 py-3 whitespace-nowrap">
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />{" "}
                        <span className="text-sm font-semibold text-slate-900">
                          {" "}
                          {new Date(log.tanggal).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}{" "}
                        </span>{" "}
                      </div>{" "}
                      <div className="text-xs text-slate-400 mt-0.5 ml-5.5">
                        {" "}
                        {new Date(log.tanggal).toLocaleTimeString("id-ID", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}{" "}
                      </div>{" "}
                    </td>{" "}
                    <td className="px-6 py-3 whitespace-nowrap">
                      {" "}
                      <div className="flex items-center gap-3">
                        {" "}
                        <div className="w-7 h-7 flex items-center justify-center flex-shrink-0 bg-emerald-50 text-emerald-600">
                          {" "}
                          <PackagePlus className="w-3.5 h-3.5" />{" "}
                        </div>{" "}
                        <span className="text-sm font-bold text-slate-900">
                          {log.nama}
                        </span>{" "}
                      </div>{" "}
                    </td>{" "}
                    <td className="px-6 py-3 whitespace-nowrap text-right">
                      {" "}
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-black border bg-emerald-50 border-emerald-200 text-emerald-700">
                        {" "}
                        +{log.qty}{" "}
                        unit{" "}
                      </span>{" "}
                    </td>{" "}
                    <td className="px-6 py-3 whitespace-nowrap text-right text-sm font-bold text-slate-700">
                      {" "}
                      Rp {(log.hargaBeli || 0).toLocaleString("id-ID")}
                    </td>{" "}
                    <td className="px-6 py-3 whitespace-nowrap text-right text-sm font-bold text-slate-700">
                      {" "}
                      Rp {(log.hargaJual || 0).toLocaleString("id-ID")}
                    </td>{" "}
                    <td className="px-6 py-3 whitespace-nowrap text-right text-sm font-black text-slate-700">
                      {" "}
                      Rp {((log.hargaBeli || 0) * log.qty).toLocaleString("id-ID")}
                    </td>{" "}
                    <td className="px-6 py-3 whitespace-nowrap text-right">
                      {" "}
                      <div className="flex justify-end gap-2">
                        {" "}
                        <button
                          onClick={() => handleViewDetail(log)}
                          className="p-1.5 text-teal-600 hover:bg-teal-50 rounded transition-colors"
                          title="Detail"
                        >
                          {" "}
                          <Eye className="w-4 h-4" />{" "}
                        </button>{" "}
                        <button
                          onClick={() => handleEdit(log)}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                          title="Edit"
                        >
                          {" "}
                          <Edit2 className="w-4 h-4" />{" "}
                        </button>{" "}
                        <button
                          onClick={() => handleDelete(log.id)}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
                          title="Hapus"
                        >
                          {" "}
                          <Trash2 className="w-4 h-4" />{" "}
                        </button>{" "}
                      </div>{" "}
                    </td>{" "}
                  </tr>
                ))
              ) : (
                <tr>
                  {" "}
                  <td colSpan="7" className="px-6 py-20 text-center">
                    {" "}
                    <Truck className="w-10 h-10 text-slate-200 mx-auto mb-3" />{" "}
                    <p className="text-slate-400 font-semibold text-sm">
                      Belum ada data pemasokan barang.
                    </p>{" "}
                    <p className="text-slate-300 text-xs mt-1">
                      Klik tombol"Tambah Pasokan" untuk mencatat pasokan baru.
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
        totalItems={filteredLogs.length}
        itemsPerPage={itemsPerPage}
        onItemsPerPageChange={setItemsPerPage}
      />{" "}
    </div>{" "}
      {/* Modal */}{" "}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {" "}
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setIsModalOpen(false)}
          />{" "}
          <div className="relative bg-white w-full max-w-md shadow-2xl overflow-hidden">
            {" "}
            {/* Modal Header */}{" "}
            <div className="bg-[#0a0a0a] px-6 py-5 flex items-center justify-between">
              {" "}
              <div className="flex items-center gap-3">
                {" "}
                <div className="w-8 h-8 bg-red-600 flex items-center justify-center">
                  {" "}
                  <PackagePlus className="w-4 h-4 text-white" />{" "}
                </div>{" "}
                <h3 className="text-white font-black text-base uppercase tracking-wider">
                  {editingId ? "Edit Pasokan" : "Tambah Pasokan"}
                </h3>{" "}
              </div>{" "}
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-500 hover:text-white transition-colors p-1"
              >
                {" "}
                <X className="w-5 h-5" />{" "}
              </button>{" "}
            </div>{" "}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {" "}
              {errorMsg && (
                <div className="rounded bg-red-50 border-l-4 border-red-600 text-red-700 px-4 py-3 text-sm font-semibold">
                  {" "}
                  {errorMsg}{" "}
                </div>
              )}{" "}
              <div>
                {" "}
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.15em] mb-1.5">
                  Pilih Barang
                </label>{" "}
                <select
                  required
                  disabled={!!editingId} // Disable sparepart selection when editing
                  value={formData.sparepartId}
                  onChange={(e) => {
                    const spId = e.target.value;
                    const sp = spareparts.find(s => s.id === Number(spId));
                    setFormData({ 
                      ...formData, 
                      sparepartId: spId,
                      hargaJualBaru: sp ? sp.harga : ""
                    });
                  }}
                  className={`w-full px-4 py-3 border-2 border-slate-200 text-slate-900 text-sm font-semibold focus:outline-none focus:border-red-600 transition-all ${!!editingId ? 'bg-slate-100 cursor-not-allowed' : 'bg-white'}`}
                >
                  {" "}
                  <option value="">-- Pilih barang --</option>{" "}
                  {spareparts.map((sp) => (
                    <option key={sp.id} value={sp.id}>
                      {sp.nama} (Stok: {sp.stok})
                    </option>
                  ))}{" "}
                </select>{" "}
              </div>{" "}
              <div>
                {" "}
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.15em] mb-1.5">
                  Jumlah Masuk (Unit)
                </label>{" "}
                <input
                  type="number"
                  required
                  min="1"
                  value={formData.qty}
                  onChange={(e) =>
                    setFormData({ ...formData, qty: e.target.value })
                  }
                  className="w-full px-4 py-3 border-2 border-slate-200 text-slate-900 text-sm font-semibold focus:outline-none focus:border-red-600 transition-all"
                />{" "}
              </div>{" "}
              <div>
                {" "}
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.15em] mb-1.5">
                  Harga Beli Satuan (Modal)
                </label>{" "}
                <input
                  type="number"
                  required
                  min="0"
                  value={formData.hargaBeli}
                  onChange={(e) =>
                    setFormData({ ...formData, hargaBeli: e.target.value })
                  }
                  className="w-full px-4 py-3 border-2 border-slate-200 text-slate-900 text-sm font-semibold focus:outline-none focus:border-red-600 transition-all"
                />{" "}
              </div>
              <div>
                {" "}
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.15em] mb-1.5">
                  Perbarui Harga Jual (Opsional)
                </label>{" "}
                <input
                  type="number"
                  min="0"
                  value={formData.hargaJualBaru}
                  onChange={(e) =>
                    setFormData({ ...formData, hargaJualBaru: e.target.value })
                  }
                  className="w-full px-4 py-3 border-2 border-slate-200 text-slate-900 text-sm font-semibold focus:outline-none focus:border-red-600 transition-all"
                />{" "}
                <p className="text-xs text-slate-500 mt-1">Isi jika harga jual ingin diubah.</p>
              </div>
              <div>
                {" "}
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.15em] mb-1.5">
                  Nama Supplier
                </label>{" "}
                <input
                  type="text"
                  value={formData.supplier}
                  onChange={(e) =>
                    setFormData({ ...formData, supplier: e.target.value })
                  }
                  className="w-full px-4 py-3 border-2 border-slate-200 text-slate-900 text-sm font-semibold focus:outline-none focus:border-red-600 transition-all"
                />{" "}
              </div>
              <div>
                {" "}
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.15em] mb-1.5">
                  Keterangan (Opsional)
                </label>{" "}
                <input
                  type="text"
                  value={formData.keterangan}
                  onChange={(e) =>
                    setFormData({ ...formData, keterangan: e.target.value })
                  }
                  className="w-full px-4 py-3 border-2 border-slate-200 text-slate-900 text-sm font-semibold focus:outline-none focus:border-red-600 transition-all"
                />{" "}
              </div>{" "}
              <div className="flex gap-3 pt-2">
                {" "}
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-3 border-2 border-slate-200 text-slate-700 font-black text-sm uppercase tracking-wider hover:bg-slate-50 transition-colors"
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
                  {isSubmitting ? "Menyimpan..." : "Simpan"}{" "}
                </button>{" "}
              </div>{" "}
            </form>{" "}
          </div>{" "}
        </div>
      )}{" "}

      {/* Modal Detail */}{" "}
      {isDetailModalOpen && selectedDetailLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {" "}
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setIsDetailModalOpen(false)}
          />{" "}
          <div className="relative bg-white w-full max-w-sm shadow-2xl overflow-hidden">
            {" "}
            {/* Modal Header */}{" "}
            <div className="bg-[#0a0a0a] px-6 py-5 flex items-center justify-between">
              {" "}
              <div className="flex items-center gap-3">
                {" "}
                <div className="w-8 h-8 bg-red-600 flex items-center justify-center">
                  {" "}
                  <Info className="w-4 h-4 text-white" />{" "}
                </div>{" "}
                <h3 className="text-white font-black text-base uppercase tracking-wider">
                  Detail Pasokan
                </h3>{" "}
              </div>{" "}
              <button
                onClick={() => setIsDetailModalOpen(false)}
                className="text-slate-500 hover:text-white transition-colors p-1"
              >
                {" "}
                <X className="w-5 h-5" />{" "}
              </button>{" "}
            </div>{" "}
            <div className="p-6 space-y-4">
              {" "}
              <div>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.15em] mb-1">
                  Nama Barang
                </p>
                <p className="text-sm font-semibold text-slate-900">{selectedDetailLog.nama}</p>
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.15em] mb-1">
                  Supplier
                </p>
                <p className="text-sm font-semibold text-slate-900">{selectedDetailLog.supplier || "-"}</p>
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.15em] mb-1">
                  Keterangan
                </p>
                <p className="text-sm text-slate-700">{selectedDetailLog.keterangan || "-"}</p>
              </div>
              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-3 rounded border border-slate-100">
                <div>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.15em] mb-1">Qty</p>
                  <p className="text-sm font-semibold text-emerald-600">+{selectedDetailLog.qty} unit</p>
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.15em] mb-1">Total Modal</p>
                  <p className="text-sm font-bold text-slate-900">Rp {((selectedDetailLog.hargaBeli || 0) * selectedDetailLog.qty).toLocaleString("id-ID")}</p>
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.15em] mb-1">Harga Beli / Unit</p>
                  <p className="text-sm font-medium text-slate-700">Rp {(selectedDetailLog.hargaBeli || 0).toLocaleString("id-ID")}</p>
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.15em] mb-1">Harga Jual / Unit</p>
                  <p className="text-sm font-medium text-slate-700">Rp {(selectedDetailLog.hargaJual || 0).toLocaleString("id-ID")}</p>
                </div>
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.15em] mb-1">
                  Waktu Transaksi
                </p>
                <p className="text-sm font-semibold text-slate-900">
                  {new Date(selectedDetailLog.tanggal).toLocaleString("id-ID")}
                </p>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setIsDetailModalOpen(false)}
                  className="w-full py-3 border-2 border-slate-200 text-slate-700 font-black text-sm uppercase tracking-wider hover:bg-slate-50 transition-colors"
                >
                  Tutup
                </button>
              </div>
            </div>{" "}
          </div>{" "}
        </div>
      )}

      {/* Modal Konfirmasi Hapus */}
      <ConfirmModal
        isOpen={deleteConfirmOpen}
        onClose={() => {
          setDeleteConfirmOpen(false);
          setItemToDelete(null);
        }}
        onConfirm={confirmDelete}
        title="Konfirmasi Hapus"
        message="Yakin ingin menghapus data pemasokan ini? Stok barang akan dikurangi."
      />
    </div>
  );
}
