const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/category.controller');
const { verifyToken, requireRole } = require('../middlewares/auth');

const adminOnly = [verifyToken, requireRole('ADMIN')];

router.get('/', categoryController.getAllCategories);
router.get('/:id', categoryController.getCategoryById);
router.post('/', adminOnly, categoryController.createCategory);
router.put('/:id', adminOnly, categoryController.updateCategory);
router.delete('/:id', adminOnly, categoryController.deleteCategory);

module.exports = router;
