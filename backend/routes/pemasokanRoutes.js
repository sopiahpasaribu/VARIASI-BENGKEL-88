const express = require('express');
const router = express.Router();
const pemasokanController = require('../controllers/PemasokanController');
const { verifyToken, isAdmin } = require('../middlewares/authMiddleware');

router.get('/', verifyToken, pemasokanController.getAll);
router.get('/:id', verifyToken, pemasokanController.getById);
router.post('/', verifyToken, isAdmin, pemasokanController.create);
router.put('/:id', verifyToken, isAdmin, pemasokanController.update);
router.delete('/:id', verifyToken, isAdmin, pemasokanController.delete);

module.exports = router;
