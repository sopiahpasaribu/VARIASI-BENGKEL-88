import { useState, useEffect, useMemo } from "react";
import { useStore } from "../store/useStore";
import {
  Plus,
  Trash2,
  Receipt,
  CheckCircle2,
  Wrench,
  ArrowLeft,
  Eye,
  Search,
} from "lucide-react";
import Pagination from "../components/Pagination";
import { exportNotaPDF } from "../lib/exportUtils";
import { notify } from "../lib/notify";
export default function Transaksi() {
  const spareparts = useStore((state) => state.spareparts);
  const transactions = useStore((state) => state.transactions);
  const fetchTransactions = useStore((state) => state.fetchTransactions);
  const addTransaction = useStore((state) => state.addTransaction);
  const recordPembayaran = useStore((state) => state.recordPembayaran);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedTrx, setSelectedTrx] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  
  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]); // Form State
  const [pelanggan, setPelanggan] = useState("");
  const [kendaraan, setKendaraan] = useState("");
  const [keluhan, setKeluhan] = useState("");
  const [jasaMekanik, setJasaMekanik] = useState(0); // Bahan Terpakai State
  const [bahanTerpakai, setBahanTerpakai] = useState([]);
  const [selectedBahan, setSelectedBahan] = useState("");
  const [qtyBahan, setQtyBahan] = useState(1); // Pembayaran
  const [metodePembayaran, setMetodePembayaran] = useState("CASH"); // Status
  const [isSuccess, setIsSuccess] = useState(false);
  const [lastTrx, setLastTrx] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentError, setPaymentError] = useState("");
  const [createdTrxId, setCreatedTrxId] = useState(null);
  const handleAddBahan = () => {
    if (!selectedBahan) return;
    const bahanId = Number(selectedBahan);
    const bahan = spareparts.find((sp) => sp.id === bahanId);
    if (!bahan) return;
    if (qtyBahan > bahan.stok) {
      notify.warning(`Stok ${bahan.nama} tidak mencukupi! Sisa stok: ${bahan.stok}`);
      return;
    }
    const existingIndex = bahanTerpakai.findIndex((b) => b.id === bahanId);
    if (existingIndex >= 0) {
      const newBahanTerpakai = [...bahanTerpakai];
      const newQty = newBahanTerpakai[existingIndex].qty + Number(qtyBahan);
      if (newQty > bahan.stok) {
        notify.warning(`Total qty melebihi stok! Sisa stok: ${bahan.stok}`);
        return;
      }
      newBahanTerpakai[existingIndex].qty = newQty;
      setBahanTerpakai(newBahanTerpakai);
    } else {
      setBahanTerpakai([...bahanTerpakai, { ...bahan, qty: Number(qtyBahan) }]);
    }
    setSelectedBahan("");
    setQtyBahan(1);
  };
  const handleRemoveBahan = (id) => {
    setBahanTerpakai(bahanTerpakai.filter((b) => b.id !== id));
  };
  const totalHargaBahan = bahanTerpakai.reduce(
    (sum, item) => sum + item.harga * item.qty,
    0,
  );
  const totalBiaya = Number(jasaMekanik) + totalHargaBahan;
  const handleSubmit = async (e) => {
    e.preventDefault();
    setPaymentError("");
    setIsSubmitting(true);
    if (!pelanggan || !kendaraan || !keluhan) {
      notify.warning("Harap lengkapi data pelanggan dan kendaraan");
      setIsSubmitting(false);
      return;
    }
    const trxData = {
      jenisTransaksi: "service",
      pelanggan,
      kendaraan,
      keluhan,
      jasaMekanik: Number(jasaMekanik),
      totalHargaBahan,
      totalBiaya,
      bahanTerpakai,
    };
    let trxId = createdTrxId;
    if (!trxId) {
      const res = await addTransaction(trxData);
      if (res && res.data && res.data.id) {
        trxId = res.data.id;
        setCreatedTrxId(trxId);
      } else {
        setPaymentError("Gagal membuat transaksi service.");
        setIsSubmitting(false);
        return;
      }
    } // Try payment
    const payRes = await recordPembayaran({
      jenisTransaksi: "service",
      idTransaksi: trxId,
      jumlah_bayar: totalBiaya,
      metode_pembayaran: metodePembayaran,
    });
    setIsSubmitting(false);
    if (payRes) {
      setLastTrx({ ...trxData, id: trxId, metodePembayaran });
      setIsSuccess(true); // Reset form setPelanggan(''); setKendaraan(''); setKeluhan(''); setJasaMekanik(''); setBahanTerpakai([]); setMetodePembayaran('CASH'); setCreatedTrxId(null);
    } else {
      setPaymentError(
        "Pembayaran Gagal. Silakan periksa kembali dan coba lagi pembayaran.",
      );
    }
  };
  const serviceTransactions = useMemo(
    () => transactions.filter((t) => t.jenisTransaksi === "service"),
    [transactions],
  );
  
  const filteredTransactions = useMemo(() => {
    if (!searchTerm) return serviceTransactions;
    return serviceTransactions.filter((trx) => {
      const term = searchTerm.toLowerCase();
      return (
        trx.id.toLowerCase().includes(term) ||
        (trx.pelanggan && trx.pelanggan.toLowerCase().includes(term)) ||
        (trx.kendaraan && trx.kendaraan.toLowerCase().includes(term))
      );
    });
  }, [serviceTransactions, searchTerm]);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredTransactions.slice(start, start + itemsPerPage);
  }, [filteredTransactions, currentPage, itemsPerPage]);
  const renderModalContent = () => {
    if (isSuccess && lastTrx) {
      return (
        <div className="rounded max-w-2xl mx-auto bg-white p-10 shadow-sm border border-slate-200 text-center my-8">
          {" "}
          <div className="rounded w-20 h-20 bg-green-50 flex items-center justify-center mx-auto mb-6 shadow-sm border-2 border-green-200">
            {" "}
            <CheckCircle2 className="w-10 h-10 text-green-600" />{" "}
          </div>{" "}
          <h2 className="text-3xl font-bold text-slate-900 mb-3 tracking-tight">
            Transaksi Berhasil!
          </h2>{" "}
          <p className="text-slate-500 mb-8 font-medium">
            Data transaksi telah disimpan dan stok otomatis diperbarui.
          </p>{" "}
          <div className="rounded bg-slate-50 border-2 border-slate-200 p-6 text-left mb-8 shadow-sm">
            {" "}
            <div className="rounded flex justify-between items-center border-b border-slate-200 pb-4 mb-4">
              {" "}
              <h3 className="font-bold text-slate-900 flex items-center gap-2">
                {" "}
                <Receipt className="w-5 h-5 text-red-600" /> Nota Perbaikan{" "}
              </h3>{" "}
              <span className="text-sm font-medium text-slate-500">
                {new Date().toLocaleDateString("id-ID")}
              </span>{" "}
            </div>{" "}
            <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
              {" "}
              <div>
                {" "}
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.15em] mb-1">
                  Pelanggan
                </p>{" "}
                <p className="font-bold text-slate-900">
                  {lastTrx.pelanggan}
                </p>{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.15em] mb-1">
                  Kendaraan
                </p>{" "}
                <p className="font-bold text-slate-900">
                  {lastTrx.kendaraan}
                </p>{" "}
              </div>{" "}
            </div>{" "}
            <div className="space-y-3 mb-6">
              {" "}
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.15em] border-b border-slate-200 pb-2">
                Rincian Biaya
              </p>{" "}
              <div className="flex justify-between text-sm">
                {" "}
                <span className="text-slate-600 font-medium">
                  Jasa Mekanik
                </span>{" "}
                <span className="font-bold text-slate-900">
                  Rp {lastTrx.jasaMekanik.toLocaleString("id-ID")}
                </span>{" "}
              </div>{" "}
              {lastTrx.bahanTerpakai.map((item, i) => (
                <div key={i} className="flex justify-between text-sm">
                  {" "}
                  <span className="text-slate-600 font-medium">
                    {item.nama} (x{item.qty})
                  </span>{" "}
                  <span className="font-bold text-slate-900">
                    Rp {(item.harga * item.qty).toLocaleString("id-ID")}
                  </span>{" "}
                </div>
              ))}{" "}
            </div>{" "}
            <div className="rounded flex justify-between items-center pt-5 border-t-2 border-dashed border-slate-300">
              {" "}
              <span className="font-bold text-slate-900 text-lg">
                Total
              </span>{" "}
              <span className="font-bold text-red-600 text-xl">
                Rp {lastTrx.totalBiaya.toLocaleString("id-ID")}
              </span>{" "}
            </div>{" "}
            <div className="flex justify-between items-center pt-3">
              {" "}
              <span className="text-slate-600 font-medium">
                Metode Pembayaran
              </span>{" "}
              <span className="font-bold text-slate-900">
                {lastTrx.metodePembayaran}
              </span>{" "}
            </div>{" "}
          </div>{" "}
          <div className="flex flex-col md:flex-row gap-3">
            {" "}
            <button
              onClick={() => exportNotaPDF(lastTrx)}
              className="bg-[#0a0a0a] hover:bg-slate-800 text-white font-black uppercase tracking-widest text-sm py-4 px-8 transition-all active:scale-[0.98] w-full flex-1"
            >
              {" "}
              CETAK NOTA{" "}
            </button>{" "}
            <button
              onClick={() => {
                setIsSuccess(false);
                setIsModalOpen(false);
              }}
              className="bg-red-600 hover:bg-red-700 text-white font-black uppercase tracking-widest text-sm py-4 px-8 transition-all active:scale-[0.98] w-full flex-1"
            >
              {" "}
              TUTUP{" "}
            </button>{" "}
          </div>{" "}
        </div>
      );
    }
    return (
      <div className="bg-slate-50">
        {" "}
        <div className="rounded bg-white px-6 py-5 border-b border-slate-200 flex items-center justify-between sticky top-0 z-10">
          {" "}
          <div>
            {" "}
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">
              Tambah Transaksi Service
            </h2>{" "}
            <p className="text-slate-500 text-sm font-medium mt-1">
              Isi data pelanggan, keluhan, dan sparepart yang digunakan.
            </p>{" "}
          </div>{" "}
          <button
            onClick={() => setIsModalOpen(false)}
            className="text-slate-400 hover:text-red-600 transition-colors p-2 bg-slate-100 hover:bg-red-50"
          >
            {" "}
            <ArrowLeft className="w-5 h-5" />{" "}
          </button>{" "}
        </div>{" "}
        <form
          onSubmit={handleSubmit}
          className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-8"
        >
          {" "}
          {/* Form Kiri */}{" "}
          <div className="lg:col-span-2 space-y-8">
            {" "}
            <div className="rounded bg-white p-6 md:p-8 shadow-sm border border-slate-200">
              {" "}
              <h2 className="text-lg font-bold text-slate-900 mb-5 pb-3 border-b border-slate-100 flex items-center gap-2">
                {" "}
                <div className="p-2 bg-red-600 text-white">
                  {" "}
                  <Wrench className="w-4 h-4" />{" "}
                </div>{" "}
                DATA PELANGGAN & KENDARAAN{" "}
              </h2>{" "}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {" "}
                <div>
                  {" "}
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.15em] mb-1.5">
                    Nama Pelanggan
                  </label>{" "}
                  <input
                    type="text"
                    required
                    value={pelanggan}
                    onChange={(e) => setPelanggan(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-slate-200 text-slate-900 text-sm font-semibold focus:outline-none focus:border-red-600 transition-all bg-slate-50 focus:bg-white"
                  />{" "}
                </div>{" "}
                <div>
                  {" "}
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.15em] mb-1.5">
                    Jenis Kendaraan
                  </label>{" "}
                  <input
                    type="text"
                    required
                    value={kendaraan}
                    onChange={(e) => setKendaraan(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-slate-200 text-slate-900 text-sm font-semibold focus:outline-none focus:border-red-600 transition-all bg-slate-50 focus:bg-white"
                  />{" "}
                </div>{" "}
                <div className="md:col-span-2">
                  {" "}
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.15em] mb-1.5">
                    Keluhan / Kerusakan
                  </label>{" "}
                  <textarea
                    rows={3}
                    value={keluhan}
                    onChange={(e) => setKeluhan(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-slate-200 text-slate-900 text-sm font-semibold focus:outline-none focus:border-red-600 transition-all bg-slate-50 focus:bg-white"
                  />{" "}
                </div>{" "}
              </div>{" "}
            </div>{" "}
            <div className="rounded bg-white p-6 md:p-8 shadow-sm border border-slate-200">
              {" "}
              <h2 className="text-lg font-bold text-slate-900 mb-5 pb-3 border-b border-slate-100 flex items-center gap-2">
                {" "}
                <div className="p-2 bg-red-600 text-white">
                  {" "}
                  <Receipt className="w-4 h-4" />{" "}
                </div>{" "}
                PENGGUNAAN BARANG / SPAREPART{" "}
              </h2>{" "}
              <div className="flex flex-col sm:flex-row gap-3 items-end mb-6">
                {" "}
                <div className="flex-1 w-full">
                  {" "}
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.15em] mb-1.5">
                    Pilih Barang
                  </label>{" "}
                  <select
                    value={selectedBahan}
                    onChange={(e) => setSelectedBahan(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-slate-200 text-slate-900 text-sm font-semibold focus:outline-none focus:border-red-600 transition-all bg-slate-50 focus:bg-white"
                  >
                    {" "}
                    <option value="">-- Pilih Barang --</option>{" "}
                    {spareparts.map((sp) => (
                      <option
                        key={sp.id}
                        value={sp.id}
                        disabled={sp.stok === 0}
                      >
                        {" "}
                        {sp.nama} (Stok: {sp.stok}) - Rp{" "}
                        {sp.harga.toLocaleString("id-ID")}{" "}
                      </option>
                    ))}{" "}
                  </select>{" "}
                </div>{" "}
                <div className="w-full sm:w-24">
                  {" "}
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.15em] mb-1.5">
                    Qty
                  </label>{" "}
                  <input
                    type="number"
                    min="1"
                    value={qtyBahan}
                    onChange={(e) => setQtyBahan(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-slate-200 text-slate-900 text-sm font-semibold focus:outline-none focus:border-red-600 transition-all bg-slate-50 focus:bg-white"
                  />{" "}
                </div>{" "}
                <button
                  type="button"
                  onClick={handleAddBahan}
                  disabled={!selectedBahan}
                  className="rounded w-full sm:w-auto bg-[#0a0a0a] text-white hover:bg-slate-800 px-5 py-3 transition-all disabled:opacity-50 flex items-center justify-center font-black text-sm uppercase tracking-wider h-[46px]"
                >
                  {" "}
                  TAMBAH{" "}
                </button>{" "}
              </div>{" "}
              {/* List Bahan Terpakai */}{" "}
              <div className="rounded border-2 border-slate-200 overflow-hidden">
                {" "}
                <table className="w-full text-left text-sm">
                  {" "}
                  <thead className="bg-red-600 ">
                    {" "}
                    <tr>
                      {" "}
                      <th className="px-6 py-4 text-xs font-bold text-white uppercase tracking-wider">
                        Nama Barang
                      </th>{" "}
                      <th className="px-6 py-4 text-xs font-bold text-white uppercase tracking-wider">Qty</th>{" "}
                      <th className="px-6 py-4 text-xs font-bold text-white uppercase tracking-wider">
                        Subtotal
                      </th>{" "}
                      <th className="px-6 py-4 text-xs font-bold text-white uppercase tracking-wider text-center w-16"></th>{" "}
                    </tr>{" "}
                  </thead>{" "}
                  <tbody>
                    {" "}
                    {bahanTerpakai.length === 0 ? (
                      <tr>
                        <td
                          colSpan={4}
                          className="px-4 py-8 text-center text-slate-400 font-medium"
                        >
                          Belum ada barang ditambahkan
                        </td>
                      </tr>
                    ) : (
                      bahanTerpakai.map((item) => (
                        <tr
                          key={item.id}
                          className="border-b border-slate-100 last:border-0 hover:bg-slate-50/50"
                        >
                          {" "}
                          <td className="px-4 py-3 font-bold text-slate-900">
                            {item.nama}
                          </td>{" "}
                          <td className="px-4 py-3 text-slate-600 font-medium">
                            {item.qty}
                          </td>{" "}
                          <td className="px-4 py-3 text-slate-900 font-bold">
                            Rp {(item.harga * item.qty).toLocaleString("id-ID")}
                          </td>{" "}
                          <td className="px-4 py-3 text-center">
                            {" "}
                            <button
                              type="button"
                              onClick={() => handleRemoveBahan(item.id)}
                              className="text-slate-400 hover:text-red-600 transition-colors p-1 hover:bg-red-50"
                            >
                              {" "}
                              <Trash2 className="w-4 h-4" />{" "}
                            </button>{" "}
                          </td>{" "}
                        </tr>
                      ))
                    )}{" "}
                  </tbody>{" "}
                </table>{" "}
              </div>{" "}
            </div>{" "}
          </div>{" "}
          {/* Panel Kanan - Ringkasan */}{" "}
          <div className="space-y-6">
            {" "}
            <div className="rounded bg-white p-6 md:p-8 shadow-sm border border-slate-200 sticky top-6">
              {" "}
              <h2 className="text-lg font-bold text-slate-900 mb-5 pb-3 border-b border-slate-100 flex items-center gap-2">
                {" "}
                <div className="p-2 bg-[#0a0a0a] text-white">
                  {" "}
                  <Receipt className="w-4 h-4" />{" "}
                </div>{" "}
                RINGKASAN BIAYA{" "}
              </h2>{" "}
              <div className="space-y-4 mb-6">
                {" "}
                <div>
                  {" "}
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.15em] mb-1.5">
                    Biaya Jasa Mekanik
                  </label>{" "}
                  <div className="relative">
                    {" "}
                    <span className="absolute left-4 top-3.5 text-slate-400 font-black">
                      Rp
                    </span>{" "}
                    <input
                      type="number"
                      min="0"
                      required
                      value={jasaMekanik}
                      onChange={(e) => setJasaMekanik(e.target.value)}
                      className="w-full pl-12 pr-4 py-3 border-2 border-slate-200 text-slate-900 text-sm font-semibold focus:outline-none focus:border-red-600 transition-all bg-slate-50 focus:bg-white"
                    />{" "}
                  </div>{" "}
                </div>{" "}
                <div className="rounded flex justify-between items-center text-sm border-t border-slate-100 pt-5">
                  {" "}
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.15em]">
                    Total Harga Barang
                  </span>{" "}
                  <span className="font-bold text-slate-900">
                    Rp {totalHargaBahan.toLocaleString("id-ID")}
                  </span>{" "}
                </div>{" "}
                <div className="flex justify-between items-center text-sm">
                  {" "}
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.15em]">
                    Jasa Mekanik
                  </span>{" "}
                  <span className="font-bold text-slate-900">
                    Rp {Number(jasaMekanik).toLocaleString("id-ID")}
                  </span>{" "}
                </div>{" "}
              </div>{" "}
              <div className="mb-6">
                {" "}
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.15em] mb-1.5">
                  Metode Pembayaran
                </label>{" "}
                <select
                  value={metodePembayaran}
                  onChange={(e) => setMetodePembayaran(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-slate-200 text-slate-900 text-sm font-semibold focus:outline-none focus:border-red-600 transition-all bg-slate-50 focus:bg-white"
                >
                  {" "}
                  <option value="CASH">Tunai (Cash)</option>{" "}
                  <option value="TRANSFER">Transfer Bank</option>{" "}
                </select>{" "}
              </div>{" "}
              <div className="rounded bg-[#0a0a0a] p-5 mb-6 text-white border-l-4 border-red-600">
                {" "}
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.15em] mb-1">
                  Total Tagihan
                </div>{" "}
                <div className="text-3xl font-black">
                  Rp {totalBiaya.toLocaleString("id-ID")}
                </div>{" "}
              </div>{" "}
              {paymentError && (
                <div className="rounded bg-red-50 border-l-4 border-red-600 text-red-700 px-4 py-3 text-sm font-semibold mb-6">
                  {" "}
                  {paymentError}{" "}
                </div>
              )}{" "}
              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded w-full bg-red-600 hover:bg-red-700 text-white font-black text-sm uppercase tracking-wider py-4 px-4 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-60 h-[52px]"
              >
                {" "}
                <CheckCircle2 className="w-5 h-5" />{" "}
                {isSubmitting
                  ? "MEMPROSES..."
                  : createdTrxId
                    ? "COBA BAYAR LAGI"
                    : "SIMPAN & CETAK NOTA"}{" "}
              </button>{" "}
            </div>{" "}
          </div>{" "}
        </form>{" "}
      </div>
    );
  };
  return (
    <div className="space-y-6">
      {" "}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight uppercase">
          Riwayat Service & Perbaikan
        </h1>
        <p className="text-slate-500 mt-1 text-sm font-medium">
          Daftar transaksi service dan perbaikan kendaraan.
        </p>
      </div>
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
        <div className="relative w-full md:w-1/3">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="search"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="block w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 text-sm font-medium text-slate-900 placeholder-slate-400 focus:outline-none focus:border-red-600 transition-all shadow-sm"
          />
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="w-full md:w-auto inline-flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 text-sm font-semibold uppercase tracking-wider transition-all shadow-sm active:scale-[0.98]"
        >
          <Plus className="w-5 h-5" /> TAMBAH TRANSAKSI
        </button>
      </div>
      <div>
        <div className="rounded bg-white shadow-sm border border-slate-200 overflow-x-auto">
          {" "}
        <table className="w-full text-left text-sm">
          {" "}
          <thead className="bg-red-600 ">
            <tr>
              <th className="px-6 py-4 text-xs font-bold text-white uppercase tracking-wider">
                ID / Tanggal
              </th>
              <th className="px-6 py-4 text-xs font-bold text-white uppercase tracking-wider">
                Pelanggan & Kendaraan
              </th>
              <th className="px-6 py-4 text-xs font-bold text-white uppercase tracking-wider">
                Keluhan
              </th>
              <th className="px-6 py-4 text-xs font-bold text-white uppercase tracking-wider">
                Pembayaran
              </th>
              <th className="px-6 py-4 text-xs font-bold text-white uppercase tracking-wider text-right">
                Total Biaya
              </th>
              <th className="px-6 py-4 text-xs font-bold text-white uppercase tracking-wider text-center">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody>
            {" "}
            {paginatedData.length === 0 ? (
              <tr>
                {" "}
                <td
                  colSpan={5}
                  className="px-6 py-8 text-center text-slate-400 font-medium"
                >
                  Belum ada transaksi service.
                </td>
              </tr>
            ) : (
              paginatedData.map((trx) => (
                <tr
                  key={trx.id}
                  className="even:bg-slate-50 hover:bg-slate-100 transition-colors"
                >
                  {" "}
                  <td className="px-6 py-3">
                    {" "}
                    <div className="font-bold text-slate-900">
                      {trx.id}
                    </div>{" "}
                    <div className="text-slate-500">
                      {new Date(trx.tanggal).toLocaleDateString("id-ID")}
                    </div>{" "}
                  </td>{" "}
                  <td className="px-6 py-3">
                    {" "}
                    <div className="font-bold text-slate-900">
                      {trx.pelanggan}
                    </div>{" "}
                    <div className="text-slate-500">{trx.kendaraan}</div>{" "}
                  </td>{" "}
                  <td className="px-6 py-3 text-slate-600 max-w-xs truncate">
                    {" "}
                    {trx.keluhan}{" "}
                  </td>{" "}
                  <td className="px-6 py-3">
                    {" "}
                    <span
                      className={`px-2 py-1 text-xs font-bold ${trx.statusPembayaran === "Lunas" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}
                    >
                      {" "}
                      {trx.statusPembayaran}{" "}
                    </span>{" "}
                    {trx.statusPembayaran === "Lunas" && trx.pembayaran && (
                      <div className="text-xs text-slate-500 mt-1">
                        {trx.pembayaran.metode_pembayaran}
                      </div>
                    )}{" "}
                  </td>{" "}
                  <td className="px-6 py-3 text-right font-bold text-slate-900">
                    Rp {trx.totalBiaya.toLocaleString("id-ID")}
                  </td>
                  <td className="px-6 py-3 text-center">
                    <button
                      onClick={() => {
                        setSelectedTrx(trx);
                        setDetailModalOpen(true);
                      }}
                      className="inline-flex items-center justify-center bg-slate-100 hover:bg-red-50 text-slate-500 hover:text-red-600 p-2 transition-colors border border-slate-200 hover:border-red-200"
                      title="Lihat Detail"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}{" "}
          </tbody>{" "}
          </table>{" "}
        </div>
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          totalItems={filteredTransactions.length}
          itemsPerPage={itemsPerPage}
          onItemsPerPageChange={setItemsPerPage}
        />{" "}
      </div>
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 overflow-hidden">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => !isSubmitting && !isSuccess && setIsModalOpen(false)}
          ></div>
          <div className="relative bg-slate-50 w-full max-w-6xl max-h-full shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="overflow-y-auto flex-1">
              {renderModalContent()}
            </div>
          </div>
        </div>
      )}

      {/* Modal Detail Transaksi */}
      {detailModalOpen && selectedTrx && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 overflow-hidden">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setDetailModalOpen(false)}
          ></div>
          <div className="rounded relative bg-white w-full max-w-2xl max-h-full shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200 border border-slate-200">
            <div className="bg-[#0a0a0a] px-6 py-5 flex items-center justify-between sticky top-0 z-10">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-red-600 flex items-center justify-center">
                  <Receipt className="w-4 h-4 text-white" />
                </div>
                <h3 className="text-white font-black text-base uppercase tracking-wider">
                  Detail Transaksi
                </h3>
              </div>
              <button
                onClick={() => setDetailModalOpen(false)}
                className="text-slate-500 hover:text-white transition-colors p-1"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto">
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">ID Transaksi</p>
                  <p className="font-bold text-slate-900">{selectedTrx.id}</p>
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Tanggal</p>
                  <p className="font-bold text-slate-900">{new Date(selectedTrx.tanggal).toLocaleDateString("id-ID")}</p>
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Pelanggan</p>
                  <p className="font-bold text-slate-900">{selectedTrx.pelanggan}</p>
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Kendaraan</p>
                  <p className="font-bold text-slate-900">{selectedTrx.kendaraan}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Keluhan</p>
                  <p className="text-slate-900">{selectedTrx.keluhan || "-"}</p>
                </div>
              </div>

              <div className="rounded border border-slate-200 mb-6">
                <div className="rounded bg-slate-50 px-4 py-2 border-b border-slate-200">
                  <p className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Rincian Biaya</p>
                </div>
                <div className="p-4 space-y-3">
                  <div className="rounded flex justify-between items-center pb-3 border-b border-slate-100">
                    <span className="text-slate-600 font-medium">Jasa Mekanik</span>
                    <span className="font-bold text-slate-900">Rp {(selectedTrx.jasaMekanik || 0).toLocaleString("id-ID")}</span>
                  </div>
                  
                  {selectedTrx.bahanTerpakai && selectedTrx.bahanTerpakai.length > 0 && (
                    <div>
                      <span className="text-slate-600 font-medium mb-2 block">Barang/Sparepart:</span>
                      <ul className="space-y-1.5">
                        {selectedTrx.bahanTerpakai.map((item, idx) => (
                          <li key={idx} className="flex justify-between items-center text-sm pl-4">
                            <span className="text-slate-500">- {item.nama} <span className="text-slate-400">(x{item.qty})</span></span>
                            <span className="font-medium text-slate-700">Rp {(item.harga * item.qty).toLocaleString("id-ID")}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
                <div className="rounded bg-red-50 p-4 border-t border-slate-200 flex justify-between items-center">
                  <span className="font-black text-red-700 uppercase tracking-wider text-sm">Total Biaya</span>
                  <span className="text-xl font-black text-red-700">Rp {selectedTrx.totalBiaya.toLocaleString("id-ID")}</span>
                </div>
              </div>
              
              <div className="rounded bg-slate-50 p-4 border border-slate-200 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Status Pembayaran</p>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 text-[10px] uppercase font-black tracking-wider ${selectedTrx.statusPembayaran === "Lunas" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                      {selectedTrx.statusPembayaran}
                    </span>
                    {selectedTrx.statusPembayaran === "Lunas" && selectedTrx.pembayaran && (
                      <span className="text-xs font-bold text-slate-600">
                        ({selectedTrx.pembayaran.metode_pembayaran})
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
