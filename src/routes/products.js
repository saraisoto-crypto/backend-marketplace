const express = require('express');
const router = express.Router();
const productController = require('../controllers/product.controller');
const { verifyToken, requireRole } = require('../middlewares/auth');

const adminOnly = [verifyToken, requireRole('ADMIN')];

router.get('/', productController.getAllProducts);
router.get('/:id', productController.getProductById);
router.post('/', adminOnly, productController.createProduct);
router.put('/:id', adminOnly, productController.updateProduct);
router.delete('/:id', adminOnly, productController.deleteProduct);

module.exports = router;
