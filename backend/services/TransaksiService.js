const transaksiRepository = require('../repositories/TransaksiRepository');
const barangRepository = require('../repositories/BarangRepository');
const { sequelize, MaterialLog } = require('../models');

class TransaksiServiceBackend {
  async getHistory() {
    const services = await transaksiRepository.getServiceHistory();
    const penjualan = await transaksiRepository.getPenjualanHistory();
    return { services, penjualan };
  }

  async createService(data, userId) {
    const transaction = await sequelize.transaction();
    try {
      const pelanggan = await transaksiRepository.findOrCreatePelanggan(
        data.pelanggan,
        data.kendaraan,
        transaction
      );

      const trxId = 'TRX-' + Date.now();

      const service = await transaksiRepository.createService({
        id: trxId,
        id_pelanggan: pelanggan.id,
        keluhan: data.keluhan,
        total_harga_barang: data.totalHargaBahan,
        total_biaya_jasa: data.jasaMekanik,
        total_keseluruhan: data.totalBiaya,
        id_user: userId
      }, transaction);

      if (data.bahanTerpakai && data.bahanTerpakai.length > 0) {
        for (const item of data.bahanTerpakai) {
          const barang = await barangRepository.findById(item.id);
          if (!barang || barang.stok < item.qty) {
            throw new Error(`Stok barang ${item.nama} tidak mencukupi`);
          }

          await transaksiRepository.createDetailService({
            id_transaksi_service: trxId,
            id_barang: barang.id,
            qty: item.qty,
            harga_satuan: item.harga,
            subtotal: item.harga * item.qty
          }, transaction);

          // Kurangi stok
          await barang.update({ stok: barang.stok - item.qty }, { transaction });

          // Catat riwayat keluar
          await MaterialLog.create({
            id: 'LOG-' + Date.now() + Math.floor(Math.random() * 1000),
            id_barang: barang.id,
            qty: item.qty,
            type: 'OUT',
            harga_beli: barang.harga_beli || 0,
            keterangan: `Penggunaan Service (${trxId})`,
            tanggal: new Date()
          }, { transaction });
        }
      }

      await transaction.commit();
      return service;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async createPenjualan(data, userId) {
    const transaction = await sequelize.transaction();
    try {
      let id_pelanggan = null;
      if (data.pelanggan && data.pelanggan !== 'Pelanggan Umum') {
        const pelanggan = await transaksiRepository.findOrCreatePelanggan(data.pelanggan, null, transaction);
        id_pelanggan = pelanggan.id;
      }

      const trxId = 'TRX-' + Date.now();

      const penjualan = await transaksiRepository.createPenjualan({
        id: trxId,
        id_pelanggan,
        total_harga: data.totalBiaya,
        id_user: userId
      }, transaction);

      if (data.bahanTerpakai && data.bahanTerpakai.length > 0) {
        for (const item of data.bahanTerpakai) {
          const barang = await barangRepository.findById(item.id);
          if (!barang || barang.stok < item.qty) {
            throw new Error(`Stok barang ${item.nama} tidak mencukupi`);
          }

          await transaksiRepository.createDetailPenjualan({
            id_transaksi_penjualan: trxId,
            id_barang: barang.id,
            qty: item.qty,
            harga_satuan: item.harga,
            subtotal: item.harga * item.qty
          }, transaction);

          // Kurangi stok
          await barang.update({ stok: barang.stok - item.qty }, { transaction });

          // Catat riwayat keluar
          await MaterialLog.create({
            id: 'LOG-' + Date.now() + Math.floor(Math.random() * 1000),
            id_barang: barang.id,
            qty: item.qty,
            type: 'OUT',
            harga_beli: barang.harga_beli || 0,
            keterangan: `Penjualan Langsung (${trxId})`,
            tanggal: new Date()
          }, { transaction });
        }
      }

      await transaction.commit();
      return penjualan;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}

module.exports = new TransaksiServiceBackend();
