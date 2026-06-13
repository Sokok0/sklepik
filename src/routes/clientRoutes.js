const express = require('express');
const { requireAuth, requireRole } = require('../middlewares/auth');
const {
  showDashboard,
  placeOrder,
  addReview,
  addReaction,
} = require('../controllers/clientController');

const clientRouter = express.Router();

clientRouter.use(requireAuth, requireRole('client'));
clientRouter.get('/dashboard', showDashboard);
clientRouter.post('/products/:id/order', placeOrder);
clientRouter.post('/products/:id/review', addReview);
clientRouter.post('/products/:id/reaction', addReaction);

module.exports = { clientRouter };