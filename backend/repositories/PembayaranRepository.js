const { Pembayaran } = require('../models');

class PembayaranRepository {
  async findByTransaksiService(id_transaksi_service) {
    return await Pembayaran.findOne({ where: { id_transaksi_service } });
  }

  async findByTransaksiPenjualan(id_transaksi_penjualan) {
    return await Pembayaran.findOne({ where: { id_transaksi_penjualan } });
  }

  async create(data, transaction) {
    return await Pembayaran.create(data, { transaction });
  }
}

module.exports = new PembayaranRepository();
