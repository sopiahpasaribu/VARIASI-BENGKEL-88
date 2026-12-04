const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const TransaksiPenjualan = require('./TransaksiPenjualan');
const Barang = require('./Barang');

const DetailPenjualan = sequelize.define('DetailPenjualan', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  id_transaksi_penjualan: {
    type: DataTypes.STRING,
    allowNull: false,
    references: {
      model: TransaksiPenjualan,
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
  tableName: 'detail_penjualan',
  timestamps: true
});

module.exports = DetailPenjualan;
