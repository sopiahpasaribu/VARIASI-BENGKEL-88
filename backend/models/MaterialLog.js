const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Barang = require('./Barang');

const MaterialLog = sequelize.define('MaterialLog', {
  id: {
    type: DataTypes.STRING,
    primaryKey: true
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
    allowNull: false
  },
  type: {
    type: DataTypes.ENUM('IN', 'OUT'),
    allowNull: false
  },
  harga_beli: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    defaultValue: 0
  },
  keterangan: {
    type: DataTypes.STRING,
    allowNull: true
  },
  tanggal: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'material_logs',
  timestamps: true
});

module.exports = MaterialLog;
