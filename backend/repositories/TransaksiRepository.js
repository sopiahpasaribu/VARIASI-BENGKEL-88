const {
  TransaksiService, DetailServiceBarang,
  TransaksiPenjualan, DetailPenjualan,
  Pelanggan, Barang, Pembayaran
} = require('../models');

class TransaksiRepository {
  async getServiceHistory() {
    return await TransaksiService.findAll({
      include: [
        { model: Pelanggan },
        { model: Pembayaran },
        { model: DetailServiceBarang, include: [{ model: Barang }] }
      ],
      order: [['tanggal', 'DESC']]
    });
  }

  async getPenjualanHistory() {
    return await TransaksiPenjualan.findAll({
      include: [
        { model: Pelanggan },
        { model: Pembayaran },
        { model: DetailPenjualan, include: [{ model: Barang }] }
      ],
      order: [['tanggal', 'DESC']]
    });
  }

  async findOrCreatePelanggan(nama, jenis_kendaraan, transaction) {
    const [pelanggan] = await Pelanggan.findOrCreate({
      where: { nama },
      defaults: { nama, jenis_kendaraan: jenis_kendaraan || null },
      transaction
    });
    // Update jenis_kendaraan jika sudah ada tapi berbeda (misal ganti kendaraan)
    if (jenis_kendaraan && pelanggan.jenis_kendaraan !== jenis_kendaraan) {
      await pelanggan.update({ jenis_kendaraan }, { transaction });
    }
    return pelanggan;
  }

  async createService(data, transaction) {
    return await TransaksiService.create(data, { transaction });
  }

  async createDetailService(data, transaction) {
    return await DetailServiceBarang.create(data, { transaction });
  }

  async createPenjualan(data, transaction) {
    return await TransaksiPenjualan.create(data, { transaction });
  }

  async createDetailPenjualan(data, transaction) {
    return await DetailPenjualan.create(data, { transaction });
  }
}

module.exports = new TransaksiRepository();


