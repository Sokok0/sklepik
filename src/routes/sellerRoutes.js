const express = require('express');
const { requireAuth, requireRole } = require('../middlewares/auth');
const {
  showDashboard,
  showNewProductForm,
  createProduct,
  showEditProductForm,
  updateProduct,
  deleteProduct,
} = require('../controllers/sellerController');

const sellerRouter = express.Router();

sellerRouter.use(requireAuth, requireRole('seller'));
sellerRouter.get('/dashboard', showDashboard);
sellerRouter.get('/products/new', showNewProductForm);
sellerRouter.post('/products', createProduct);
sellerRouter.get('/products/:id/edit', showEditProductForm);
sellerRouter.post('/products/:id/edit', updateProduct);
sellerRouter.post('/products/:id/delete', deleteProduct);

module.exports = { sellerRouter };