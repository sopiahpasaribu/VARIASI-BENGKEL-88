const express = require('express');
const router = express.Router();
const barangController = require('../controllers/BarangController');
const { verifyToken, isAdmin } = require('../middlewares/authMiddleware');

router.get('/', verifyToken, barangController.getAll);
router.get('/logs/history', verifyToken, barangController.getMaterialLogs);
router.get('/:id', verifyToken, barangController.getById);
router.post('/', verifyToken, isAdmin, barangController.create);
router.put('/:id', verifyToken, isAdmin, barangController.update);
router.delete('/:id', verifyToken, isAdmin, barangController.delete);

module.exports = router;
