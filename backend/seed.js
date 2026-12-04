require('dotenv').config();
const bcrypt = require('bcrypt');
const {
  sequelize, User, Barang, Pelanggan,
  Pemasokan, DetailPemasokan,
  TransaksiService, DetailServiceBarang,
  TransaksiPenjualan, DetailPenjualan,
  Pembayaran, MaterialLog
} = require('./models');

const tglLalu = (h) => { const d = new Date(); d.setDate(d.getDate() - h); return d; };

const dataBarang = [
  { kode: 'BRG-001', nama: 'Oli Mesin Shell 10W-40',        kategori: 'Oli',         harga: 85000,  harga_beli: 65000,  stok: 50 },
  { kode: 'BRG-002', nama: 'Oli Mesin Enduro 20W-50',       kategori: 'Oli',         harga: 55000,  harga_beli: 40000,  stok: 45 },
  { kode: 'BRG-003', nama: 'Oli Gardan Yamalube',           kategori: 'Oli',         harga: 35000,  harga_beli: 25000,  stok: 30 },
  { kode: 'BRG-004', nama: 'Filter Oli Honda Beat',         kategori: 'Suku Cadang', harga: 25000,  harga_beli: 15000,  stok: 60 },
  { kode: 'BRG-005', nama: 'Kampas Rem Depan Universal',    kategori: 'Suku Cadang', harga: 45000,  harga_beli: 30000,  stok: 40 },
  { kode: 'BRG-006', nama: 'Kampas Rem Belakang Universal', kategori: 'Suku Cadang', harga: 35000,  harga_beli: 22000,  stok: 35 },
  { kode: 'BRG-007', nama: 'Busi NGK CR7HSA',               kategori: 'Suku Cadang', harga: 28000,  harga_beli: 18000,  stok: 80 },
  { kode: 'BRG-008', nama: 'Rantai RK 428H',                kategori: 'Suku Cadang', harga: 120000, harga_beli: 85000,  stok: 20 },
  { kode: 'BRG-009', nama: 'Aki GS Astra 5Ah',              kategori: 'Suku Cadang', harga: 195000, harga_beli: 145000, stok: 15 },
  { kode: 'BRG-010', nama: 'Ban Dalam IRC 70/90-17',        kategori: 'Suku Cadang', harga: 55000,  harga_beli: 38000,  stok: 25 },
  { kode: 'BRG-011', nama: 'Stiker Variasi Racing Stripe',  kategori: 'Aksesoris',   harga: 75000,  harga_beli: 45000,  stok: 30 },
  { kode: 'BRG-012', nama: 'Spion Kaca Cembung Variasi',    kategori: 'Aksesoris',   harga: 65000,  harga_beli: 40000,  stok: 20 },
];

const dataPelanggan = [
  { nama: 'Budi Santoso',    jenis_kendaraan: 'Honda Beat - B 1234 ABC'    },
  { nama: 'Siti Rahayu',     jenis_kendaraan: 'Yamaha NMAX - D 5678 XYZ'  },
  { nama: 'Ahmad Fauzi',     jenis_kendaraan: 'Honda Vario - B 9012 DEF'  },
  { nama: 'Dewi Lestari',    jenis_kendaraan: 'Suzuki GSX - F 3456 GHI'   },
  { nama: 'Eko Prasetyo',    jenis_kendaraan: 'Kawasaki KLX - B 7890 JKL' },
  { nama: 'Fitri Handayani', jenis_kendaraan: 'Yamaha Aerox - Z 1234 MNO' },
  { nama: 'Gunawan Wibowo',  jenis_kendaraan: 'Honda PCX - B 5678 PQR'    },
  { nama: 'Hani Pratiwi',    jenis_kendaraan: 'Yamaha Mio M3 - T 9012 STU'},
  { nama: 'Irvan Setiawan',  jenis_kendaraan: 'Honda Supra - B 3456 VWX'  },
  { nama: 'Julia Permata',   jenis_kendaraan: 'Vespa Sprint - D 7890 YZA' },
];

const suppliers = [
  'PT. Indoparts Sejahtera', 'CV. Mitra Motor Indonesia',
  'PT. Astra Components', 'UD. Berkah Spare Part', 'PT. Federal Parts'
];

async function seed() {
  try {
    await sequelize.sync({ force: true });
    console.log('DB synced.\n');

    const adminEx = await User.findOne({ where: { username: 'admin' } });
    if (!adminEx) { await User.create({ username: 'admin', password: await bcrypt.hash('admin123', 10), role: 'ADMIN' }); }
    const pemilikEx = await User.findOne({ where: { username: 'pemilik' } });
    if (!pemilikEx) { await User.create({ username: 'pemilik', password: await bcrypt.hash('pemilik123', 10), role: 'PEMILIK' }); }
    const user = await User.findOne({ where: { username: 'admin' } });
    console.log('Users OK');

    const bMap = {};
    for (const b of dataBarang) {
      const [brg] = await Barang.findOrCreate({ where: { kode: b.kode }, defaults: b });
      bMap[b.kode] = brg;
    }
    console.log('Barang OK (' + dataBarang.length + ' item)');

    const pList = [];
    for (const p of dataPelanggan) {
      const [pel] = await Pelanggan.findOrCreate({ where: { nama: p.nama }, defaults: p });
      pList.push(pel);
    }
    console.log('Pelanggan OK (' + dataPelanggan.length + ' orang)');

    const pItems = [
      ['BRG-001',20,65000,60],['BRG-002',15,40000,55],['BRG-003',10,25000,50],
      ['BRG-004',30,15000,45],['BRG-005',20,30000,40],['BRG-006',15,22000,35],
      ['BRG-007',40,18000,30],['BRG-008',10,85000,25],['BRG-009',8,145000,20],
      ['BRG-010',12,38000,15],['BRG-011',15,45000,10],['BRG-012',10,40000,5],
    ];
    let pmCount = 0;
    for (const [i,[kode,qty,hb,hl]] of pItems.entries()) {
      const b = bMap[kode]; const sup = suppliers[i % suppliers.length]; const tgl = tglLalu(hl);
      const pm = await Pemasokan.create({ supplier: sup, keterangan: 'Restock ' + b.nama, tanggal: tgl, id_user: user.id });
      await DetailPemasokan.create({ id_pemasokan: pm.id, id_barang: b.id, qty, harga_beli: hb });
      const lid = 'LOG-IN-' + String(i+1).padStart(3,'0');
      if (!await MaterialLog.findOne({ where: { id: lid } })) {
        await MaterialLog.create({ id: lid, id_barang: b.id, qty, type: 'IN', harga_beli: hb, keterangan: 'Pasokan dari ' + sup, tanggal: tgl });
      }
      pmCount++;
    }
    console.log('Pemasokan OK (' + pmCount + ' transaksi)');

    const svcData = [
      [0,'Ganti oli mesin + filter',[['BRG-001',1],['BRG-004',1]],30000,58,true,'CASH'],
      [1,'Rem depan bunyi, ganti kampas rem',[['BRG-005',1]],50000,50,true,'CASH'],
      [2,'Ganti busi dan tune up rutin',[['BRG-007',1]],35000,45,true,'TRANSFER'],
      [3,'Rantai kendur, ganti rantai baru',[['BRG-008',1]],75000,40,true,'CASH'],
      [4,'Aki drop, tidak bisa starter',[['BRG-009',1]],25000,35,true,'CASH'],
      [5,'Ganti oli + kampas rem belakang',[['BRG-002',1],['BRG-006',1]],45000,28,true,'TRANSFER'],
      [6,'Ban bocor + ganti ban dalam',[['BRG-010',1]],40000,20,true,'CASH'],
      [7,'Service lengkap + ganti oli',[['BRG-001',1],['BRG-007',1]],60000,14,true,'CASH'],
      [8,'Rem depan dan belakang blong',[['BRG-005',1],['BRG-006',1]],80000,7,true,'CASH'],
      [9,'Ganti oli gardan + filter oli',[['BRG-003',1],['BRG-004',1]],35000,2,true,'CASH'],
    ];
    let svcCount = 0;
    for (const [i,[pi,kel,barang,jasa,hl,lunas,met]] of svcData.entries()) {
      const tid = 'TRX-SVC-' + String(i+1).padStart(3,'0');
      if (await TransaksiService.findOne({ where: { id: tid } })) continue;
      const pel = pList[pi]; const tgl = tglLalu(hl);
      let tot = 0; const dets = [];
      for (const [k,q] of barang) {
        const b = bMap[k]; const hs = Number(b.harga); tot += hs * q;
        dets.push({ id_barang: b.id, qty: q, harga_satuan: hs, subtotal: hs*q, hb: Number(b.harga_beli) });
      }
      await TransaksiService.create({ id: tid, id_pelanggan: pel.id, keluhan: kel, total_harga_barang: tot, total_biaya_jasa: jasa, total_keseluruhan: tot+jasa, tanggal: tgl, id_user: user.id });
      for (const [j,d] of dets.entries()) {
        await DetailServiceBarang.create({ id_transaksi_service: tid, id_barang: d.id_barang, qty: d.qty, harga_satuan: d.harga_satuan, subtotal: d.subtotal });
        const lid = 'LOG-OUT-S-' + (i+1) + '-' + (j+1);
        if (!await MaterialLog.findOne({ where: { id: lid } })) {
          await MaterialLog.create({ id: lid, id_barang: d.id_barang, qty: d.qty, type: 'OUT', harga_beli: d.hb, keterangan: 'Service (' + tid + ')', tanggal: tgl });
        }
      }
      if (lunas) await Pembayaran.create({ id_transaksi_service: tid, jumlah_bayar: tot+jasa, metode_pembayaran: met, tanggal: tgl });
      svcCount++;
    }
    console.log('Transaksi Service OK (' + svcCount + ' transaksi)');

    const pjlData = [
      [0,[['BRG-001',2],['BRG-004',2]],55,true,'CASH'],
      [1,[['BRG-007',3]],48,true,'CASH'],
      [2,[['BRG-005',1],['BRG-006',1]],42,true,'TRANSFER'],
      [3,[['BRG-011',2]],36,true,'CASH'],
      [4,[['BRG-012',1]],30,true,'CASH'],
      [5,[['BRG-002',1],['BRG-003',1]],24,true,'TRANSFER'],
      [6,[['BRG-008',1]],18,true,'CASH'],
      [7,[['BRG-009',1]],12,true,'CASH'],
      [8,[['BRG-010',2],['BRG-007',2]],6,true,'CASH'],
      [9,[['BRG-001',1],['BRG-011',1]],1,true,'CASH'],
    ];
    let pjlCount = 0;
    for (const [i,[pi,items,hl,lunas,met]] of pjlData.entries()) {
      const tid = 'TRX-PJL-' + String(i+1).padStart(3,'0');
      if (await TransaksiPenjualan.findOne({ where: { id: tid } })) continue;
      const pel = pList[pi]; const tgl = tglLalu(hl);
      let tot = 0; const dets = [];
      for (const [k,q] of items) {
        const b = bMap[k]; const hs = Number(b.harga); tot += hs * q;
        dets.push({ id_barang: b.id, qty: q, harga_satuan: hs, subtotal: hs*q, hb: Number(b.harga_beli) });
      }
      await TransaksiPenjualan.create({ id: tid, id_pelanggan: pel.id, total_harga: tot, tanggal: tgl, id_user: user.id });
      for (const [j,d] of dets.entries()) {
        await DetailPenjualan.create({ id_transaksi_penjualan: tid, id_barang: d.id_barang, qty: d.qty, harga_satuan: d.harga_satuan, subtotal: d.subtotal });
        const lid = 'LOG-OUT-P-' + (i+1) + '-' + (j+1);
        if (!await MaterialLog.findOne({ where: { id: lid } })) {
          await MaterialLog.create({ id: lid, id_barang: d.id_barang, qty: d.qty, type: 'OUT', harga_beli: d.hb, keterangan: 'Penjualan (' + tid + ')', tanggal: tgl });
        }
      }
      if (lunas) await Pembayaran.create({ id_transaksi_penjualan: tid, jumlah_bayar: tot, metode_pembayaran: met, tanggal: tgl });
      pjlCount++;
    }
    console.log('Transaksi Penjualan OK (' + pjlCount + ' transaksi)');

    console.log('\n===== SEEDING SELESAI =====');
    console.log('Login: admin/admin123  |  pemilik/pemilik123');
    process.exit(0);
  } catch(err) {
    console.error('ERROR:', err.message);
    if (err.original) console.error('DB:', err.original.message);
    process.exit(1);
  }
}
seed();
