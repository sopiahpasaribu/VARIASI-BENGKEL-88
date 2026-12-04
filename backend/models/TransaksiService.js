const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Pelanggan = require('./Pelanggan');
const User = require('./User');

const TransaksiService = sequelize.define('TransaksiService', {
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
  keluhan: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  total_harga_barang: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0
  },
  total_biaya_jasa: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0
  },
  total_keseluruhan: {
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
  tableName: 'transaksi_service',
  timestamps: true
});

module.exports = TransaksiService;

