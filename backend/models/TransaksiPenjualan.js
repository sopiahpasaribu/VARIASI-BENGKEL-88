const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Pelanggan = require('./Pelanggan');
const User = require('./User');

const TransaksiPenjualan = sequelize.define('TransaksiPenjualan', {
  id: {
    type: DataTypes.STRING,
    primaryKey: true
  },
  id_pelanggan: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: Pelanggan,
      key: 'id'
    }
  },
  total_harga: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0
  },
  tanggal: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  id_user: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: User,
      key: 'id'
    }
  }
}, {
  tableName: 'transaksi_penjualan',
  timestamps: true
});

module.exports = TransaksiPenjualan;
