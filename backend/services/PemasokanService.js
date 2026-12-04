const pemasokanRepository = require('../repositories/PemasokanRepository');
const barangRepository = require('../repositories/BarangRepository');
const { sequelize, MaterialLog } = require('../models');

class PemasokanService {
  async getAllPemasokan() {
    return await pemasokanRepository.findAll();
  }

  async getPemasokanById(id) {
    return await pemasokanRepository.findById(id);
  }

  async createPemasokan(data, userId) {
    const transaction = await sequelize.transaction();
    try {
      // Create Pemasokan
      const pemasokan = await pemasokanRepository.create({
        supplier: data.supplier,
        keterangan: data.keterangan,
        id_user: userId
      }, transaction);

      // We only receive one barang from frontend StokMasuk
      // But we'll design it to accept an array just in case
      const items = data.items || [{ 
        id_barang: data.sparepartId, 
        qty: data.qty,
        harga_beli: data.hargaBeli,
        harga_jual_baru: data.hargaJualBaru
      }];

      for (const item of items) {
        const barang = await barangRepository.findById(item.id_barang);
        if (!barang) throw new Error(`Barang dengan ID ${item.id_barang} tidak ditemukan`);

        await pemasokanRepository.createDetail({
          id_pemasokan: pemasokan.id,
          id_barang: item.id_barang,
          qty: item.qty,
          harga_beli: item.harga_beli || 0
        }, transaction);

        // Update stok & harga jual/beli
        const updateData = {
          stok: barang.stok + item.qty,
          harga_beli: item.harga_beli || barang.harga_beli
        };
        if (item.harga_jual_baru !== undefined && item.harga_jual_baru !== null) {
          updateData.harga = item.harga_jual_baru;
        }
        await barang.update(updateData, { transaction });

        // Log material
        await MaterialLog.create({
          id: 'LOG-' + Date.now() + Math.floor(Math.random() * 1000),
          id_barang: item.id_barang,
          qty: item.qty,
          type: 'IN',
          harga_beli: item.harga_beli || 0,
          keterangan: data.keterangan || `Pasokan dari ${data.supplier || 'Supplier'}`,
          tanggal: new Date()
        }, { transaction });
      }

      await transaction.commit();
      return pemasokan;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async updatePemasokan(id, data, userId) {
    const transaction = await sequelize.transaction();
    try {
      const pemasokan = await pemasokanRepository.findById(id);
      if (!pemasokan) throw new Error('Data pemasokan tidak ditemukan');

      // Update Pemasokan fields
      await pemasokan.update({
        supplier: data.supplier,
        keterangan: data.keterangan,
        id_user: userId
      }, { transaction });

      // Update Details (Assuming 1 detail per Pemasokan based on frontend form)
      if (pemasokan.DetailPemasokans && pemasokan.DetailPemasokans.length > 0) {
        const detail = pemasokan.DetailPemasokans[0];
        const barang = await barangRepository.findById(detail.id_barang);
        if (barang) {
          const newQty = Number(data.qty);
          const diffQty = newQty - detail.qty;
          
          if (barang.stok + diffQty < 0) {
            throw new Error(`Stok akhir tidak boleh kurang dari 0.`);
          }

          // Update stock and prices
          const updateData = { stok: barang.stok + diffQty };
          if (data.hargaBeli !== undefined) updateData.harga_beli = data.hargaBeli;
          if (data.hargaJualBaru !== undefined && data.hargaJualBaru !== null) updateData.harga = data.hargaJualBaru;
          
          await barang.update(updateData, { transaction });

          // Update Detail
          await detail.update({
            qty: newQty,
            harga_beli: data.hargaBeli || detail.harga_beli
          }, { transaction });
        }
      }

      await transaction.commit();
      return pemasokan;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async deletePemasokan(id) {
    const transaction = await sequelize.transaction();
    try {
      const pemasokan = await pemasokanRepository.findById(id);
      if (!pemasokan) throw new Error('Data pemasokan tidak ditemukan');

      // Revert stock and delete details
      if (pemasokan.DetailPemasokans && pemasokan.DetailPemasokans.length > 0) {
        for (const detail of pemasokan.DetailPemasokans) {
          const barang = await barangRepository.findById(detail.id_barang);
          if (barang) {
            if (barang.stok - detail.qty < 0) {
              throw new Error(`Penghapusan gagal: Stok barang ${barang.nama} akan menjadi negatif.`);
            }
            await barang.update({ stok: barang.stok - detail.qty }, { transaction });
          }
          await detail.destroy({ transaction });
        }
      }

      await pemasokan.destroy({ transaction });
      await transaction.commit();
      return true;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}

module.exports = new PemasokanService();
