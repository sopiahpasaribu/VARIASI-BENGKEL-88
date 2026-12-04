const transaksiService = require('../services/TransaksiService');

exports.getHistory = async (req, res) => {
  try {
    const data = await transaksiService.getHistory();
    return res.status(200).json({ success: true, message: 'Data riwayat transaksi diambil', data });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.createService = async (req, res) => {
  try {
    const data = await transaksiService.createService(req.body, req.user.id);
    return res.status(201).json({ success: true, message: 'Transaksi service berhasil disimpan', data });
  } catch (error) {
    console.error('createService error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.createPenjualan = async (req, res) => {
  try {
    const data = await transaksiService.createPenjualan(req.body, req.user.id);
    return res.status(201).json({ success: true, message: 'Transaksi penjualan berhasil disimpan', data });
  } catch (error) {
    console.error('createPenjualan error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
