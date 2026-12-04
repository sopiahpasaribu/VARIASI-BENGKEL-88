const sequelize = require('../config/database');

// Import all models
const User = require('./User');
const Pelanggan = require('./Pelanggan');
const Barang = require('./Barang');
const Pemasokan = require('./Pemasokan');
const DetailPemasokan = require('./DetailPemasokan');
const TransaksiService = require('./TransaksiService');
const DetailServiceBarang = require('./DetailServiceBarang');
const TransaksiPenjualan = require('./TransaksiPenjualan');
const DetailPenjualan = require('./DetailPenjualan');
const Pembayaran = require('./Pembayaran');
const MaterialLog = require('./MaterialLog');

// Define Relationships

// User -> Pemasokan
User.hasMany(Pemasokan, { foreignKey: 'id_user' });
Pemasokan.belongsTo(User, { foreignKey: 'id_user' });

// Pemasokan -> DetailPemasokan
Pemasokan.hasMany(DetailPemasokan, { foreignKey: 'id_pemasokan' });
DetailPemasokan.belongsTo(Pemasokan, { foreignKey: 'id_pemasokan' });

// Barang -> DetailPemasokan
Barang.hasMany(DetailPemasokan, { foreignKey: 'id_barang' });
DetailPemasokan.belongsTo(Barang, { foreignKey: 'id_barang' });

// Pelanggan -> TransaksiService
Pelanggan.hasMany(TransaksiService, { foreignKey: 'id_pelanggan' });
TransaksiService.belongsTo(Pelanggan, { foreignKey: 'id_pelanggan' });

// Barang -> MaterialLog
Barang.hasMany(MaterialLog, { foreignKey: 'id_barang' });
MaterialLog.belongsTo(Barang, { foreignKey: 'id_barang' });

// User -> TransaksiService
User.hasMany(TransaksiService, { foreignKey: 'id_user' });
TransaksiService.belongsTo(User, { foreignKey: 'id_user' });

// TransaksiService -> DetailServiceBarang
TransaksiService.hasMany(DetailServiceBarang, { foreignKey: 'id_transaksi_service' });
DetailServiceBarang.belongsTo(TransaksiService, { foreignKey: 'id_transaksi_service' });

// Barang -> DetailServiceBarang
Barang.hasMany(DetailServiceBarang, { foreignKey: 'id_barang' });
DetailServiceBarang.belongsTo(Barang, { foreignKey: 'id_barang' });

// Pelanggan -> TransaksiPenjualan
Pelanggan.hasMany(TransaksiPenjualan, { foreignKey: 'id_pelanggan' });
TransaksiPenjualan.belongsTo(Pelanggan, { foreignKey: 'id_pelanggan' });

// User -> TransaksiPenjualan
User.hasMany(TransaksiPenjualan, { foreignKey: 'id_user' });
TransaksiPenjualan.belongsTo(User, { foreignKey: 'id_user' });

// TransaksiPenjualan -> DetailPenjualan
TransaksiPenjualan.hasMany(DetailPenjualan, { foreignKey: 'id_transaksi_penjualan' });
DetailPenjualan.belongsTo(TransaksiPenjualan, { foreignKey: 'id_transaksi_penjualan' });

// Barang -> DetailPenjualan
Barang.hasMany(DetailPenjualan, { foreignKey: 'id_barang' });
DetailPenjualan.belongsTo(Barang, { foreignKey: 'id_barang' });

// TransaksiService -> Pembayaran
TransaksiService.hasOne(Pembayaran, { foreignKey: 'id_transaksi_service' });
Pembayaran.belongsTo(TransaksiService, { foreignKey: 'id_transaksi_service' });

// TransaksiPenjualan -> Pembayaran
TransaksiPenjualan.hasOne(Pembayaran, { foreignKey: 'id_transaksi_penjualan' });
Pembayaran.belongsTo(TransaksiPenjualan, { foreignKey: 'id_transaksi_penjualan' });

module.exports = {
  sequelize,
  User,
  Pelanggan,
  Barang,
  Pemasokan,
  DetailPemasokan,
  TransaksiService,
  DetailServiceBarang,
  TransaksiPenjualan,
  DetailPenjualan,
  Pembayaran,
  MaterialLog
};

