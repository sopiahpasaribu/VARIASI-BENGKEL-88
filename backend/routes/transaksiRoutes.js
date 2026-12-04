const express = require('express');
const router = express.Router();
const transaksiController = require('../controllers/TransaksiController');
const { verifyToken, isAdmin } = require('../middlewares/authMiddleware');

router.get('/history', verifyToken, transaksiController.getHistory);
router.post('/service', verifyToken, isAdmin, transaksiController.createService);
router.post('/penjualan', verifyToken, isAdmin, transaksiController.createPenjualan);

module.exports = router;
