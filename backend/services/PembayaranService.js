const pembayaranRepository = require('../repositories/PembayaranRepository');
const { TransaksiService, TransaksiPenjualan } = require('../models');

class PembayaranService {
  async bayar(data) {
    const { jenisTransaksi, idTransaksi, jumlah_bayar, metode_pembayaran } = data;

    if (jenisTransaksi !== 'service' && jenisTransaksi !== 'penjualan') {
      throw new Error('Jenis transaksi tidak valid');
    }

    if (jenisTransaksi === 'service') {
      const transaksi = await TransaksiService.findByPk(idTransaksi);
      if (!transaksi) throw new Error('Transaksi service tidak ditemukan');

      const existing = await pembayaranRepository.findByTransaksiService(idTransaksi);
      if (existing) throw new Error('Transaksi ini sudah dibayar');

      return await pembayaranRepository.create({
        id_transaksi_service: idTransaksi,
        jumlah_bayar: jumlah_bayar ?? transaksi.total_keseluruhan,
        metode_pembayaran: metode_pembayaran || 'CASH'
      });
    }

    const transaksi = await TransaksiPenjualan.findByPk(idTransaksi);
    if (!transaksi) throw new Error('Transaksi penjualan tidak ditemukan');

    const existing = await pembayaranRepository.findByTransaksiPenjualan(idTransaksi);
    if (existing) throw new Error('Transaksi ini sudah dibayar');

    return await pembayaranRepository.create({
      id_transaksi_penjualan: idTransaksi,
      jumlah_bayar: jumlah_bayar ?? transaksi.total_harga,
      metode_pembayaran: metode_pembayaran || 'CASH'
    });
  }
}

module.exports = new PembayaranService();
