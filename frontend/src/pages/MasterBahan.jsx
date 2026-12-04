import React, { useState, useMemo } from "react";
import { useStore } from "../store/useStore";
import { Plus, Edit2, Trash2, Search, X, Package } from "lucide-react";
import Pagination from "../components/Pagination";
import ExportButton from "../components/ExportButton";
import { exportMasterBahanPDF, exportMasterBahanExcel } from "../lib/exportUtils";
import ConfirmModal from "../components/ConfirmModal";
import { notify } from "../lib/notify";
export default function MasterBahan() {
  const { spareparts, addSparepart, updateSparepart, deleteSparepart } =
    useStore();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterKategori, setFilterKategori] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null); // Form State
  const [formData, setFormData] = useState({
    kode: "",
    nama: "",
    kategori: "Oli",
  });
  const categories = ["Oli", "Suku Cadang", "Aksesoris", "Lainnya"];
  const filteredSpareparts = useMemo(() => {
    return [...spareparts]
      .sort((a, b) => (Number(b.id) || 0) - (Number(a.id) || 0))
      .filter((item) => {
        const matchesSearch = item.nama.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = filterKategori === "" || item.kategori === filterKategori;
        return matchesSearch && matchesCategory;
      });
  }, [spareparts, searchTerm, filterKategori]); // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const totalPages = Math.ceil(filteredSpareparts.length / itemsPerPage);
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredSpareparts.slice(start, start + itemsPerPage);
  }, [filteredSpareparts, currentPage, itemsPerPage]); // Reset page when search changes
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterKategori]);
  const handleOpenModal = (item = null) => {
    if (item) {
      setEditingItem(item);
      setFormData({
        kode: item.kode || "",
        nama: item.nama,
        kategori: item.kategori,
      });
    } else {
      setEditingItem(null);
      setFormData({ kode: "", nama: "", kategori: "Oli" });
    }
    setIsModalOpen(true);
  };
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingItem(null);
  };
  const [errorMsg, setErrorMsg] = useState("");
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    const payload = {
      kode: formData.kode,
      nama: formData.nama,
      kategori: formData.kategori,
    };
    try {
      if (editingItem) {
        await updateSparepart(editingItem.id, payload);
      } else {
        await addSparepart(payload);
        setCurrentPage(1);
      }
      handleCloseModal();
    } catch (err) {
      setErrorMsg(err.message || "Terjadi kesalahan saat menyimpan data.");
    }
  };

  const handleDelete = (item) => {
    if (Number(item.stok) > 0) {
      notify.warning(
        `Barang "${item.nama}" tidak dapat dihapus karena masih memiliki stok (${item.stok} unit). Kosongkan stok terlebih dahulu.`
      );
      return;
    }
    setItemToDelete(item);
    setDeleteConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (itemToDelete) {
      await deleteSparepart(itemToDelete.id);
      setDeleteConfirmOpen(false);
      setItemToDelete(null);
    }
  };
  return (
    <div className="space-y-6">
      {" "}
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight uppercase">Master Data Barang</h1>
        <p className="text-slate-500 mt-1 text-sm font-medium">
          Kelola stok sparepart dan barang bengkel.
        </p>
      </div>

      {/* Toolbar: Search & Actions */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
        <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
          <div className="relative w-full md:w-64">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-slate-400" />
            </div>
            <input
              type="text"
              placeholder="search"
              className="rounded block w-full pl-11 pr-4 py-2.5 border border-slate-200 leading-5 bg-slate-50 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 text-sm transition-all text-slate-900 font-medium"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <select
            value={filterKategori}
            onChange={(e) => setFilterKategori(e.target.value)}
            className="block w-full md:w-48 py-2.5 px-3 border border-slate-200 bg-slate-50 text-slate-900 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all cursor-pointer"
          >
            <option value="">Semua Kategori</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <ExportButton
            disabled={filteredSpareparts.length === 0}
            onExportPDF={() => exportMasterBahanPDF(filteredSpareparts)}
            onExportExcel={() => exportMasterBahanExcel(filteredSpareparts)}
          />
          <button
            onClick={() => handleOpenModal()}
            className="flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 text-sm font-semibold uppercase tracking-wider transition-all shadow-sm active:scale-[0.98] w-full md:w-auto"
          >
            <Plus className="w-5 h-5" /> Tambah Data
          </button>
        </div>
      </div>
      {/* Table & Pagination */}{" "}
      <div>
        <div className="rounded bg-white ring-1 ring-slate-200 shadow-sm overflow-hidden border-0">
          {" "}
        {/* Table */}{" "}
        <div className="overflow-x-auto">
          {" "}
          <table className="w-full ">
            {" "}
            <thead className="bg-red-600 ">
              {" "}
              <tr>
                {" "}
                <th
                  scope="col"
                  className="px-6 py-4 text-left text-xs font-bold text-white uppercase tracking-wider"
                >
                  {" "}
                  Kode{" "}
                </th>{" "}
                <th
                  scope="col"
                  className="px-6 py-4 text-left text-xs font-bold text-white uppercase tracking-wider"
                >
                  {" "}
                  Nama Barang{" "}
                </th>{" "}
                <th
                  scope="col"
                  className="px-6 py-4 text-left text-xs font-bold text-white uppercase tracking-wider"
                >
                  {" "}
                  Kategori{" "}
                </th>{" "}
                <th
                  scope="col"
                  className="px-6 py-4 text-center text-xs font-bold text-white uppercase tracking-wider"
                >
                  {" "}
                  Stok{" "}
                </th>{" "}
                <th
                  scope="col"
                  className="px-6 py-4 text-right text-xs font-bold text-white uppercase tracking-wider"
                >
                  {" "}
                  Harga Beli{" "}
                </th>{" "}
                <th
                  scope="col"
                  className="px-6 py-4 text-right text-xs font-bold text-white uppercase tracking-wider"
                >
                  {" "}
                  Harga Jual{" "}
                </th>{" "}
                <th
                  scope="col"
                  className="px-6 py-4 text-right text-xs font-bold text-white uppercase tracking-wider"
                >
                  {" "}
                  Aksi{" "}
                </th>{" "}
              </tr>{" "}
            </thead>{" "}
            <tbody className="bg-white divide-y divide-slate-100">
              {" "}
              {paginatedData.length > 0 ? (
                paginatedData.map((item) => (
                  <tr
                    key={item.id}
                    className="even:bg-slate-50 hover:bg-slate-100 transition-colors group"
                  >
                    {" "}
                    <td className="px-6 py-3 whitespace-nowrap text-sm text-slate-700 font-medium">
                      {" "}
                      {item.kode || "-"}{" "}
                    </td>{" "}
                    <td className="px-6 py-3 whitespace-nowrap">
                      {" "}
                      <div className="flex items-center gap-4">
                        {" "}
                        <div className="rounded w-8 h-8 bg-slate-100 flex items-center justify-center group-hover:bg-white group-hover:shadow-sm transition-all border border-transparent group-hover:border-slate-200">
                          {" "}
                          <Package className="w-4 h-4 text-slate-600" />{" "}
                        </div>{" "}
                        <div className="text-sm font-bold text-slate-900">
                          {item.nama}
                        </div>{" "}
                      </div>{" "}
                    </td>{" "}
                    <td className="px-6 py-3 whitespace-nowrap">
                      {" "}
                      <span
                        className={`inline-flex items-center px-3 py-1 text-xs font-bold border ${item.kategori === "Oli" ? "bg-amber-50 text-amber-700 border-amber-200" : item.kategori === "Suku Cadang" ? "bg-slate-100 text-slate-700 border-slate-200" : "bg-red-50 text-red-700 border-red-200"}`}
                      >
                        {" "}
                        {item.kategori}{" "}
                      </span>{" "}
                    </td>{" "}
                    <td className="px-6 py-3 whitespace-nowrap text-center text-sm text-slate-900 font-bold">
                      {" "}
                      {item.stok}{" "}
                    </td>{" "}
                    <td className="px-6 py-3 whitespace-nowrap text-right text-sm text-slate-900 font-bold">
                      {" "}
                      Rp {(Number(item.harga_beli) || 0).toLocaleString("id-ID")}{" "}
                    </td>{" "}
                    <td className="px-6 py-3 whitespace-nowrap text-right text-sm text-slate-900 font-bold">
                      {" "}
                      Rp {(Number(item.harga) || 0).toLocaleString("id-ID")}{" "}
                    </td>{" "}
                    <td className="px-6 py-3 whitespace-nowrap text-right text-sm font-medium">
                      {" "}
                      <div className="flex justify-end gap-2">
                        {" "}
                        <button
                          onClick={() => handleOpenModal(item)}
                          className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-colors border border-transparent hover:border-slate-200"
                          title="Edit"
                        >
                          {" "}
                          <Edit2 className="w-4 h-4" />{" "}
                        </button>{" "}
                        <button
                          onClick={() => handleDelete(item)}
                          className={`p-2 transition-colors border border-transparent ${
                            Number(item.stok) > 0
                              ? "text-slate-300 hover:text-amber-600 hover:bg-amber-50"
                              : "text-slate-400 hover:text-red-600 hover:bg-red-50 hover:border-red-100"
                          }`}
                          title={
                            Number(item.stok) > 0
                              ? `Stok masih ada (${item.stok} unit) - Tidak dapat dihapus`
                              : "Hapus"
                          }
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
                  <td colSpan="7" className="px-6 py-16 text-center">
                    {" "}
                    <div className="w-16 h-16 bg-slate-50 flex items-center justify-center mx-auto mb-4">
                      {" "}
                      <Package className="w-8 h-8 text-slate-300" />{" "}
                    </div>{" "}
                    <p className="text-slate-500 font-medium">
                      Tidak ada data barang ditemukan.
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
        totalItems={filteredSpareparts.length}
        itemsPerPage={itemsPerPage}
        onItemsPerPageChange={setItemsPerPage}
      />{" "}
    </div>{" "}
      {/* Modal Form */}{" "}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {" "}
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
            onClick={handleCloseModal}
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
                  <Package className="w-4 h-4 text-white" />{" "}
                </div>{" "}
                <h3 className="text-white font-black text-base uppercase tracking-wider">
                  {" "}
                  {editingItem ? "Edit Data Barang" : "Tambah Data Barang"}{" "}
                </h3>{" "}
              </div>{" "}
              <button
                onClick={handleCloseModal}
                className="rounded text-slate-500 hover:text-white transition-colors p-1"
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
                  Kode Barang
                </label>{" "}
                <input
                  type="text"
                  required
                  value={formData.kode}
                  onChange={(e) =>
                    setFormData({ ...formData, kode: e.target.value })
                  }
                  className="w-full px-4 py-3 border-2 border-slate-200 text-slate-900 text-sm font-semibold focus:outline-none focus:border-red-600 transition-all bg-white"
                />{" "}
              </div>{" "}
              <div>
                {" "}
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.15em] mb-1.5">
                  Nama Barang
                </label>{" "}
                <input
                  type="text"
                  required
                  value={formData.nama}
                  onChange={(e) =>
                    setFormData({ ...formData, nama: e.target.value })
                  }
                  className="w-full px-4 py-3 border-2 border-slate-200 text-slate-900 text-sm font-semibold focus:outline-none focus:border-red-600 transition-all bg-white"
                />{" "}
              </div>{" "}
              <div>
                {" "}
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.15em] mb-1.5">
                  Kategori
                </label>{" "}
                <select
                  value={formData.kategori}
                  onChange={(e) =>
                    setFormData({ ...formData, kategori: e.target.value })
                  }
                  className="w-full px-4 py-3 border-2 border-slate-200 text-slate-900 text-sm font-semibold focus:outline-none focus:border-red-600 transition-all bg-white"
                >
                  {" "}
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}{" "}
                </select>{" "}
              </div>{" "}

              <div className="flex gap-3 pt-2">
                {" "}
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="rounded flex-1 py-3 border-2 border-slate-200 text-slate-700 font-black text-sm uppercase tracking-wider hover:bg-slate-50 transition-colors"
                >
                  {" "}
                  Batal{" "}
                </button>{" "}
                <button
                  type="submit"
                  className="rounded flex-1 py-3 bg-red-600 hover:bg-red-700 text-white font-black text-sm uppercase tracking-wider transition-colors"
                >
                  {" "}
                  Simpan{" "}
                </button>{" "}
              </div>{" "}
            </form>{" "}
          </div>{" "}
        </div>
      )}{" "}

      {/* Modal Konfirmasi Hapus */}
      <ConfirmModal
        isOpen={deleteConfirmOpen}
        onClose={() => {
          setDeleteConfirmOpen(false);
          setItemToDelete(null);
        }}
        onConfirm={confirmDelete}
        title="Konfirmasi Hapus"
        message={
          <>
            Yakin ingin menghapus data barang{" "}
            <strong className="text-slate-900 font-bold">
              {itemToDelete?.nama}
            </strong>
            ? Data yang dihapus tidak dapat dikembalikan.
          </>
        }
      />
    </div>
  );
}
