const express = require('express');
const { authRouter } = require('./authRoutes');
const { clientRouter } = require('./clientRoutes');
const { sellerRouter } = require('./sellerRoutes');
const { renderHome, renderProduct } = require('../controllers/pageController');

const router = express.Router();

router.get('/', renderHome);
router.get('/products/:id', renderProduct);
router.use('/auth', authRouter);
router.use('/client', clientRouter);
router.use('/seller', sellerRouter);

module.exports = router;