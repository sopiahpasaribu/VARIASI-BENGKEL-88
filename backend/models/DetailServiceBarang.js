const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const TransaksiService = require('./TransaksiService');
const Barang = require('./Barang');

const DetailServiceBarang = sequelize.define('DetailServiceBarang', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  id_transaksi_service: {
    type: DataTypes.STRING,
    allowNull: false,
    references: {
      model: TransaksiService,
      key: 'id'
    }
  },
  id_barang: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Barang,
      key: 'id'
    }
  },
  qty: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1
  },
  harga_satuan: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  subtotal: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  }
}, {
  tableName: 'detail_service_barang',
  timestamps: true
});

module.exports = DetailServiceBarang;
