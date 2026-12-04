const barangRepository = require('../repositories/BarangRepository');
const { MaterialLog } = require('../models');

class BarangService {
  async getAllBarang() {
    return await barangRepository.findAll();
  }

  async getBarangById(id) {
    return await barangRepository.findById(id);
  }

  async getMaterialLogs() {
    return await barangRepository.findAllMaterialLogs();
  }

  async createBarang(data, userId) {
    if (!data.nama) throw new Error('Nama barang harus diisi');

    const barang = await barangRepository.create({
      kode: data.kode,
      nama: data.nama,
      kategori: data.kategori
    });

    return barang;
  }

  async updateBarang(id, data, userId) {
    if (!data.nama) throw new Error('Nama barang harus diisi');

    const oldBarang = await barangRepository.findById(id);
    if (!oldBarang) throw new Error('Barang tidak ditemukan');

    const updatedBarang = await barangRepository.update(id, {
      kode: data.kode,
      nama: data.nama,
      kategori: data.kategori
    });

    return updatedBarang;
  }

  async deleteBarang(id) {
    const barang = await barangRepository.findById(id);
    if (!barang) throw new Error('Barang tidak ditemukan');

    if (Number(barang.stok) > 0) {
      throw new Error(`Barang "${barang.nama}" tidak dapat dihapus karena masih memiliki stok (${barang.stok} unit).`);
    }

    try {
      return await barangRepository.delete(id);
    } catch (err) {
      if (err.name === 'SequelizeForeignKeyConstraintError') {
        throw new Error(`Barang "${barang.nama}" tidak dapat dihapus karena memiliki riwayat transaksi atau pemasokan.`);
      }
      throw err;
    }
  }
}

module.exports = new BarangService();
