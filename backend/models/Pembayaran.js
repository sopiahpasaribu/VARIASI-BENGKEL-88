const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const TransaksiService = require('./TransaksiService');
const TransaksiPenjualan = require('./TransaksiPenjualan');

const Pembayaran = sequelize.define('Pembayaran', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  id_transaksi_service: {
    type: DataTypes.STRING,
    allowNull: true,
    references: {
      model: TransaksiService,
      key: 'id'
    }
  },
  id_transaksi_penjualan: {
    type: DataTypes.STRING,
    allowNull: true,
    references: {
      model: TransaksiPenjualan,
      key: 'id'
    }
  },
  jumlah_bayar: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  metode_pembayaran: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'CASH'
  },
  tanggal: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'pembayaran',
  timestamps: true
});

module.exports = Pembayaran;
