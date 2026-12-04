const pembayaranService = require('../services/PembayaranService');

exports.create = async (req, res) => {
  try {
    const pembayaran = await pembayaranService.bayar(req.body);
    return res.status(201).json({ success: true, message: 'Pembayaran berhasil dicatat', data: pembayaran });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};
