require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const bcrypt = require('bcrypt');
const { sequelize, User } = require('./models');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Pastikan akun default Admin & Pemilik selalu tersedia (tidak menimpa akun yang sudah ada)
async function ensureDefaultUsers() {
  const defaults = [
    { username: 'admin', password: 'admin123', role: 'ADMIN' },
    { username: 'pemilik', password: 'pemilik123', role: 'PEMILIK' }
  ];

  for (const def of defaults) {
    const existing = await User.findOne({ where: { username: def.username } });
    if (!existing) {
      const hashedPassword = await bcrypt.hash(def.password, 10);
      await User.create({ username: def.username, password: hashedPassword, role: def.role });
      console.log(`Default user '${def.username}' (${def.role}) berhasil dibuat.`);
    }
  }
}

// Test DB Connection
sequelize.authenticate()
  .then(() => console.log('Database connected successfully.'))
  .catch(err => console.error('Unable to connect to the database:', err));

// Sync Models
sequelize.sync({ alter: true })
  .then(() => {
    console.log('Database synchronized.');
    return ensureDefaultUsers();
  })
  .catch(err => console.error('Error syncing database:', err));

// Basic Route
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to Bengkel Motor 88 API' });
});

const authRoutes = require('./routes/authRoutes');
const barangRoutes = require('./routes/barangRoutes');
const pemasokanRoutes = require('./routes/pemasokanRoutes');
const transaksiRoutes = require('./routes/transaksiRoutes');
const pembayaranRoutes = require('./routes/pembayaranRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/barang', barangRoutes);
app.use('/api/pemasokan', pemasokanRoutes);
app.use('/api/transaksi', transaksiRoutes);
app.use('/api/pembayaran', pembayaranRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}.`);
});
