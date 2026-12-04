import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx-js-style";
import { saveAs } from "file-saver";
import { notify } from "./notify";

const logoUrl = "/logo.png";

// ─── Helpers ────────────────────────────────────────────────────────────────

const formatRupiah = (value) =>
  "Rp " + Number(value || 0).toLocaleString("id-ID");

const formatDate = (dateStr) => {
  if (!dateStr) return "-";
  return new Date(dateStr).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const timestamp = () =>
  new Date().toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

const loadImgBase64 = async (url) => {
  const res = await fetch(url);
  const blob = await res.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

// ─── PDF Brand Header ────────────────────────────────────────────────────────

function drawPdfHeader(doc, logoBase64) {
  const pageW = doc.internal.pageSize.getWidth();

  // Background putih header
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, pageW, 28, "F");

  // Logo
  let textX = 36;
  if (logoBase64) {
    doc.addImage(logoBase64, "PNG", 10, 2, 24, 24);
    textX = 38;
  } else {
    // Logo placeholder (lingkaran merah)
    doc.setFillColor(220, 38, 38);
    doc.circle(20, 14, 9, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
    doc.text("M88", 20, 15.5, { align: "center" });
    textX = 34;
  }

  // Nama bengkel
  doc.setTextColor(20, 20, 20);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("BENGKEL VARIASI MOTOR 88", textX, 11);

  // Alamat
  doc.setTextColor(80, 80, 80);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.text("Jl. Lintas Sumatera No.97, Sipirok, Tapanuli Selatan, Sumatera Utara", textX, 18);

  // Tanggal cetak (kanan atas)
  doc.setTextColor(80, 80, 80);
  doc.setFontSize(7.5);
  doc.text("Dicetak: " + timestamp(), pageW - 14, 13, { align: "right" });
}

function addPageNumbers(doc) {
  const totalPages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(
      "Halaman " + i + " dari " + totalPages,
      pageW - 14,
      pageH - 8,
      { align: "right" }
    );
    doc.text("BENGKEL VARIASI MOTOR 88 - Sistem Manajemen Bengkel", 14, pageH - 8);
  }
}

/**
 * Buat dan langsung download PDF.
 * @param {object} opts
 * @param {string}   opts.title
 * @param {string}   [opts.subtitle]
 * @param {string[]} opts.head
 * @param {any[][]}  opts.rows
 * @param {number[]} [opts.rightCols]  kolom yang rata kanan
 * @param {{label:string, value:string}} [opts.totalRow]
 * @param {string}   opts.filename   tanpa .pdf
 */
export async function exportToPDF({
  title,
  subtitle,
  head,
  rows,
  rightCols = [],
  totalRow,
  filename,
}) {
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();

  try {
    const logoBase64 = await loadImgBase64(logoUrl);
    drawPdfHeader(doc, logoBase64);
  } catch (e) {
    console.error("Failed to load logo", e);
    drawPdfHeader(doc, null);
  }

  // Judul laporan
  doc.setTextColor(30, 30, 30);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text(title, 14, 38);

  if (subtitle) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(100, 100, 100);
    doc.text(subtitle, 14, 44);
  }

  // Garis pemisah
  doc.setDrawColor(220, 38, 38);
  doc.setLineWidth(0.5);
  doc.line(14, 47, pageW - 14, 47);

  // Style kolom kanan
  const columnStyles = {};
  rightCols.forEach((ci) => {
    columnStyles[ci] = { halign: "right" };
  });

  autoTable(doc, {
    startY: 51,
    head: [head],
    body: rows,
    theme: "striped",
    headStyles: {
      fillColor: [220, 38, 38],
      textColor: 255,
      fontStyle: "bold",
      fontSize: 8.5,
      halign: "left",
    },
    bodyStyles: { fontSize: 8, textColor: [30, 30, 30] },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    columnStyles,
    margin: { left: 14, right: 14 },
    didParseCell(data) {
      if (rightCols.includes(data.column.index) && data.section === "head") {
        data.cell.styles.halign = "right";
      }
    },
  });

  // Baris total (opsional)
  if (totalRow) {
    const finalY = doc.lastAutoTable.finalY + 6;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(30, 30, 30);
    doc.text(totalRow.label, pageW - 14 - 48, finalY, { align: "left" });
    doc.setTextColor(220, 38, 38);
    doc.text(String(totalRow.value), pageW - 14, finalY, { align: "right" });
  }

  addPageNumbers(doc);
  doc.save(filename + ".pdf");
}

// ─── Excel Export ────────────────────────────────────────────────────────────

/**
 * Buat dan langsung download Excel (.xlsx).
 * @param {object} opts
 * @param {string}   opts.sheetName
 * @param {string[]} opts.head
 * @param {any[][]}  opts.rows
 * @param {string}   opts.filename  tanpa .xlsx
 */
export function exportToExcel({ sheetName, head, rows, filename }) {
  const wb = XLSX.utils.book_new();

  const brandRow = ["BENGKEL VARIASI MOTOR 88 - Bengkel & Suku Cadang Motor"];
  const dateRow = ["Dicetak: " + timestamp()];

  const wsData = [brandRow, dateRow, [], head, ...rows];
  const ws = XLSX.utils.aoa_to_sheet(wsData);

  const lastCol = head.length - 1;
  ws["!merges"] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: lastCol } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: lastCol } },
  ];

  // Auto-width
  const colWidths = head.map((h, colIdx) => {
    const maxLen = Math.max(
      h.length,
      ...rows.map((r) => String(r[colIdx] ?? "").length)
    );
    return { wch: Math.min(maxLen + 4, 40) };
  });
  ws["!cols"] = colWidths;

  for (let C = 0; C < head.length; C++) {
    const cellAddress = XLSX.utils.encode_cell({ r: 3, c: C });
    if (ws[cellAddress]) {
      ws[cellAddress].s = {
        fill: {
          patternType: "solid",
          fgColor: { rgb: "DC2626" }
        },
        font: {
          color: { rgb: "FFFFFF" },
          bold: true
        }
      };
    }
  }

  XLSX.utils.book_append_sheet(wb, ws, sheetName);

  const wbOut = XLSX.write(wb, { bookType: "xlsx", type: "array" });
  saveAs(
    new Blob([wbOut], { type: "application/octet-stream" }),
    filename + ".xlsx"
  );
}

// ─── Per-modul export functions ──────────────────────────────────────────────

/** Master Bahan */
export async function exportMasterBahanPDF(data) {
  if (!data || data.length === 0) {
    notify.warning("Tidak ada data untuk diexport dengan filter saat ini.");
    return;
  }
  await exportToPDF({
    title: "Master Data Barang",
    subtitle: "Daftar sparepart dan barang bengkel BENGKEL VARIASI MOTOR 88",
    head: ["No", "Nama Barang", "Kategori", "Harga (Rp)", "Stok"],
    rows: data.map((item, i) => [
      i + 1,
      item.nama,
      item.kategori,
      formatRupiah(item.harga),
      item.stok + " unit",
    ]),
    rightCols: [3, 4],
    filename: "master_bahan_" + Date.now(),
  });
}

export function exportMasterBahanExcel(data) {
  if (!data || data.length === 0) {
    notify.warning("Tidak ada data untuk diexport dengan filter saat ini.");
    return;
  }
  exportToExcel({
    sheetName: "Master Barang",
    head: ["No", "Nama Barang", "Kategori", "Harga (Rp)", "Stok"],
    rows: data.map((item, i) => [
      i + 1,
      item.nama,
      item.kategori,
      Number(item.harga),
      item.stok,
    ]),
    filename: "master_bahan_" + Date.now(),
  });
}

/** Stok Masuk */
export async function exportStokMasukPDF(data) {
  if (!data || data.length === 0) {
    notify.warning("Tidak ada data untuk diexport dengan filter saat ini.");
    return;
  }
  await exportToPDF({
    title: "Laporan Stok Masuk",
    subtitle: "Riwayat penerimaan barang & sparepart bengkel BENGKEL VARIASI MOTOR 88",
    head: ["No", "Tanggal", "Nama Barang", "Qty Masuk", "Keterangan"],
    rows: data.map((log, i) => [
      i + 1,
      formatDate(log.tanggal),
      log.nama,
      "+" + log.qty,
      log.keterangan || "-",
    ]),
    rightCols: [3],
    filename: "stok_masuk_" + Date.now(),
  });
}

export function exportStokMasukExcel(data) {
  if (!data || data.length === 0) {
    notify.warning("Tidak ada data untuk diexport dengan filter saat ini.");
    return;
  }
  exportToExcel({
    sheetName: "Stok Masuk",
    head: ["No", "Tanggal", "Nama Barang", "Qty Masuk", "Keterangan"],
    rows: data.map((log, i) => [
      i + 1,
      formatDate(log.tanggal),
      log.nama,
      log.qty,
      log.keterangan || "-",
    ]),
    filename: "stok_masuk_" + Date.now(),
  });
}

/** Riwayat Transaksi */
export async function exportRiwayatPDF(data) {
  if (!data || data.length === 0) {
    notify.warning("Tidak ada data untuk diexport dengan filter saat ini.");
    return;
  }
  const totalBiaya = data.reduce((s, t) => s + (t.totalBiaya || 0), 0);
  await exportToPDF({
    title: "Riwayat Transaksi",
    subtitle: "Seluruh transaksi service & penjualan bengkel BENGKEL VARIASI MOTOR 88",
    head: ["No", "Tanggal", "Pelanggan", "Jenis", "Kendaraan", "Total Biaya", "Status"],
    rows: data.map((trx, i) => [
      i + 1,
      formatDate(trx.tanggal),
      trx.pelanggan,
      trx.jenisTransaksi === "service" ? "Service" : "Penjualan",
      trx.kendaraan || "-",
      formatRupiah(trx.totalBiaya),
      trx.statusPembayaran,
    ]),
    rightCols: [5],
    totalRow: { label: "Total Pendapatan:", value: formatRupiah(totalBiaya) },
    filename: "riwayat_transaksi_" + Date.now(),
  });
}

export function exportRiwayatExcel(data) {
  if (!data || data.length === 0) {
    notify.warning("Tidak ada data untuk diexport dengan filter saat ini.");
    return;
  }
  exportToExcel({
    sheetName: "Riwayat Transaksi",
    head: ["No", "Tanggal", "Pelanggan", "Jenis", "Kendaraan", "Total Biaya (Rp)", "Status Bayar"],
    rows: data.map((trx, i) => [
      i + 1,
      formatDate(trx.tanggal),
      trx.pelanggan,
      trx.jenisTransaksi === "service" ? "Service" : "Penjualan",
      trx.kendaraan || "-",
      Number(trx.totalBiaya),
      trx.statusPembayaran,
    ]),
    filename: "riwayat_transaksi_" + Date.now(),
  });
}

/** Laporan Pendapatan */
export async function exportLaporanPendapatanPDF(data, { bulan } = {}) {
  if (!data || data.length === 0) {
    notify.warning("Tidak ada data untuk diexport dengan filter saat ini.");
    return;
  }
  const totalBiaya = data.reduce((s, t) => s + (t.totalBiaya || 0), 0);
  await exportToPDF({
    title: "Laporan Pendapatan",
    subtitle: bulan ? "Periode: " + bulan : "Semua periode - bengkel BENGKEL VARIASI MOTOR 88",
    head: ["No", "Tanggal", "Pelanggan", "Jenis", "Jasa Mekanik", "Harga Barang", "Total"],
    rows: data.map((trx, i) => [
      i + 1,
      formatDate(trx.tanggal),
      trx.pelanggan,
      trx.jenisTransaksi === "service" ? "Service" : "Penjualan",
      formatRupiah(trx.jasaMekanik),
      formatRupiah(trx.totalHargaBahan),
      formatRupiah(trx.totalBiaya),
    ]),
    rightCols: [4, 5, 6],
    totalRow: { label: "Total Pendapatan:", value: formatRupiah(totalBiaya) },
    filename: "laporan_pendapatan_" + Date.now(),
  });
}

export function exportLaporanPendapatanExcel(data, { bulan } = {}) {
  if (!data || data.length === 0) {
    notify.warning("Tidak ada data untuk diexport dengan filter saat ini.");
    return;
  }
  exportToExcel({
    sheetName: "Laporan Pendapatan",
    head: ["No", "Tanggal", "Pelanggan", "Jenis", "Jasa Mekanik (Rp)", "Harga Barang (Rp)", "Total (Rp)"],
    rows: data.map((trx, i) => [
      i + 1,
      formatDate(trx.tanggal),
      trx.pelanggan,
      trx.jenisTransaksi === "service" ? "Service" : "Penjualan",
      Number(trx.jasaMekanik),
      Number(trx.totalHargaBahan),
      Number(trx.totalBiaya),
    ]),
    filename: "laporan_pendapatan_" + Date.now(),
  });
}

/** Laporan Keluar Masuk Bahan */
export async function exportLaporanBahanPDF(data, { bulan } = {}) {
  if (!data || data.length === 0) {
    notify.warning("Tidak ada data untuk diexport dengan filter saat ini.");
    return;
  }
  await exportToPDF({
    title: "Laporan Keluar Masuk Barang",
    subtitle: bulan ? "Periode: " + bulan : "Semua periode - bengkel BENGKEL VARIASI MOTOR 88",
    head: ["No", "Tanggal", "Nama Barang", "Tipe", "Qty", "Keterangan"],
    rows: data.map((log, i) => [
      i + 1,
      formatDate(log.tanggal),
      log.nama,
      log.type === "IN" ? "Masuk" : "Keluar",
      (log.type === "IN" ? "+" : "-") + log.qty,
      log.keterangan || "-",
    ]),
    rightCols: [4],
    filename: "laporan_bahan_" + Date.now(),
  });
}

export function exportLaporanBahanExcel(data, { bulan } = {}) {
  if (!data || data.length === 0) {
    notify.warning("Tidak ada data untuk diexport dengan filter saat ini.");
    return;
  }
  exportToExcel({
    sheetName: "Keluar Masuk Barang",
    head: ["No", "Tanggal", "Nama Barang", "Tipe", "Qty", "Keterangan"],
    rows: data.map((log, i) => [
      i + 1,
      formatDate(log.tanggal),
      log.nama,
      log.type === "IN" ? "Masuk" : "Keluar",
      log.qty,
      log.keterangan || "-",
    ]),
    filename: "laporan_bahan_" + Date.now(),
  });
}

/** Cetak Nota PDF */
export async function exportNotaPDF(trx) {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a5" });
  const pageW = doc.internal.pageSize.getWidth();
  
  try {
    const logoBase64 = await loadImgBase64(logoUrl);
    if (logoBase64) {
      doc.addImage(logoBase64, "PNG", 10, 10, 20, 20);
    }
  } catch (e) {
    // fallback if no logo
    doc.setFillColor(220, 38, 38);
    doc.circle(20, 20, 9, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
    doc.text("M88", 20, 21.5, { align: "center" });
  }

  // Nama bengkel
  doc.setTextColor(20, 20, 20);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("BENGKEL VARIASI MOTOR 88", 34, 16);

  // Alamat
  doc.setTextColor(80, 80, 80);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  const splitAlamat = doc.splitTextToSize("Jl. Lintas Sumatera No.97, Sipirok, Tapanuli Selatan, Sumatera Utara", pageW - 44);
  doc.text(splitAlamat, 34, 21);

  // Line separator
  doc.setDrawColor(200, 200, 200);
  doc.setLineWidth(0.5);
  doc.line(10, 32, pageW - 10, 32);

  // Title
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(30, 30, 30);
  const title = trx.jenisTransaksi === "service" ? "Nota Perbaikan" : "Nota Penjualan";
  doc.text(title, 10, 40);

  // Date
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(formatDate(trx.tanggal), pageW - 10, 40, { align: "right" });

  // Info Section
  doc.setFontSize(8);
  doc.setTextColor(100, 100, 100);
  doc.text("PELANGGAN", 10, 48);
  if (trx.jenisTransaksi === "service") {
    doc.text("KENDARAAN", pageW / 2, 48);
  }

  doc.setFont("helvetica", "bold");
  doc.setTextColor(30, 30, 30);
  doc.text(trx.pelanggan || "-", 10, 52);
  if (trx.jenisTransaksi === "service") {
    doc.text(trx.kendaraan || "-", pageW / 2, 52);
  }

  // Rincian Biaya
  doc.setFontSize(8);
  doc.setTextColor(100, 100, 100);
  doc.text("RINCIAN BIAYA", 10, 62);
  
  doc.setDrawColor(230, 230, 230);
  doc.line(10, 64, pageW - 10, 64);

  let y = 70;
  doc.setFont("helvetica", "normal");
  doc.setTextColor(50, 50, 50);

  if (trx.jenisTransaksi === "service" && trx.jasaMekanik > 0) {
    doc.text("Jasa Mekanik", 10, y);
    doc.setFont("helvetica", "bold");
    doc.text(formatRupiah(trx.jasaMekanik), pageW - 10, y, { align: "right" });
    doc.setFont("helvetica", "normal");
    y += 6;
  }

  if (trx.bahanTerpakai && trx.bahanTerpakai.length > 0) {
    trx.bahanTerpakai.forEach((item) => {
      doc.text(`${item.nama} (x${item.qty})`, 10, y);
      doc.setFont("helvetica", "bold");
      doc.text(formatRupiah(item.harga * item.qty), pageW - 10, y, { align: "right" });
      doc.setFont("helvetica", "normal");
      y += 6;
    });
  }

  doc.setDrawColor(200, 200, 200);
  doc.setLineDashPattern([1, 1], 0);
  doc.line(10, y + 2, pageW - 10, y + 2);
  doc.setLineDashPattern([], 0); // reset dash

  y += 10;
  
  // Total
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(30, 30, 30);
  doc.text("Total", 10, y);
  
  doc.setTextColor(220, 38, 38);
  doc.text(formatRupiah(trx.totalBiaya), pageW - 10, y, { align: "right" });

  y += 8;

  // Metode Pembayaran
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(100, 100, 100);
  doc.text("Metode Pembayaran", 10, y);

  doc.setFont("helvetica", "bold");
  doc.setTextColor(30, 30, 30);
  doc.text(trx.metodePembayaran || "CASH", pageW - 10, y, { align: "right" });

  doc.save(`Nota_${title.replace(" ", "")}_${trx.pelanggan || "Customer"}_${Date.now()}.pdf`);
}
