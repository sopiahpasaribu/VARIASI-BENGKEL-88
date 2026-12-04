const { Barang, MaterialLog } = require('../models');

class BarangRepository {
  async findAll() {
    return await Barang.findAll({
      order: [['id', 'DESC']]
    });
  }

  async findAllMaterialLogs() {
    return await MaterialLog.findAll({
      include: [{ model: Barang }],
      order: [['tanggal', 'DESC']]
    });
  }

  async findById(id) {
    return await Barang.findByPk(id);
  }

  async create(data) {
    return await Barang.create(data);
  }

  async update(id, data) {
    const barang = await Barang.findByPk(id);
    if (!barang) return null;
    return await barang.update(data);
  }

  async delete(id) {
    const barang = await Barang.findByPk(id);
    if (!barang) return null;
    await barang.destroy();
    return true;
  }
}

module.exports = new BarangRepository();
