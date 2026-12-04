const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Pelanggan = sequelize.define('Pelanggan', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  nama: {
    type: DataTypes.STRING,
    allowNull: false
  },
  jenis_kendaraan: {
    type: DataTypes.STRING,
    allowNull: true
  }
}, {
  tableName: 'pelanggan',
  timestamps: true
});

module.exports = Pelanggan;
