const { Pemasokan, DetailPemasokan, Barang } = require('../models');

class PemasokanRepository {
  async findAll() {
    return await Pemasokan.findAll({
      include: [{ 
        model: DetailPemasokan,
        include: [{ model: Barang }]
      }],
      order: [['tanggal', 'DESC'], ['id', 'DESC']]
    });
  }

  async findById(id) {
    return await Pemasokan.findByPk(id, {
      include: [{ 
        model: DetailPemasokan,
        include: [{ model: Barang }]
      }]
    });
  }

  async create(data, transaction) {
    return await Pemasokan.create(data, { transaction });
  }

  async createDetail(data, transaction) {
    return await DetailPemasokan.create(data, { transaction });
  }
}

module.exports = new PemasokanRepository();
