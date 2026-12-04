const barangService = require('../services/BarangService');

exports.getAll = async (req, res) => {
  try {
    const barang = await barangService.getAllBarang();
    return res.status(200).json({ success: true, message: 'Data barang berhasil diambil', data: barang });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.getMaterialLogs = async (req, res) => {
  try {
    const logs = await barangService.getMaterialLogs();
    return res.status(200).json({ success: true, message: 'Data riwayat keluar-masuk barang berhasil diambil', data: logs });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const barang = await barangService.getBarangById(req.params.id);
    if (!barang) return res.status(404).json({ success: false, message: 'Barang tidak ditemukan' });
    return res.status(200).json({ success: true, message: 'Data barang berhasil diambil', data: barang });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.create = async (req, res) => {
  try {
    const barang = await barangService.createBarang(req.body, req.user?.id);
    return res.status(201).json({ success: true, message: 'Data barang berhasil disimpan', data: barang });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.update = async (req, res) => {
  try {
    const barang = await barangService.updateBarang(req.params.id, req.body, req.user?.id);
    return res.status(200).json({ success: true, message: 'Data barang berhasil diupdate', data: barang });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.delete = async (req, res) => {
  try {
    const deleted = await barangService.deleteBarang(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: 'Barang tidak ditemukan' });
    return res.status(200).json({ success: true, message: 'Data barang berhasil dihapus' });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};
