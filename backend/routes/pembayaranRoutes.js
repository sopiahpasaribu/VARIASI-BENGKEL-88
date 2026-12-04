const express = require('express');
const router = express.Router();
const pembayaranController = require('../controllers/PembayaranController');
const { verifyToken, isAdmin } = require('../middlewares/authMiddleware');

router.post('/', verifyToken, isAdmin, pembayaranController.create);

module.exports = router;
