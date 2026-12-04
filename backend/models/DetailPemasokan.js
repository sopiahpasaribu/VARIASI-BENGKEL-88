const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Pemasokan = require('./Pemasokan');
const Barang = require('./Barang');

const DetailPemasokan = sequelize.define('DetailPemasokan', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  id_pemasokan: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Pemasokan,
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
  harga_beli: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0
  }
}, {
  tableName: 'detail_pemasokan',
  timestamps: true
});

module.exports = DetailPemasokan;
