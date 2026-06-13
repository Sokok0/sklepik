const { listProducts, getProductById, getReviewsForProduct } = require('../services/productService');
const { listOrdersForUser } = require('../services/orderService');

async function renderHome(req, res, next) {
  try {
    const products = await listProducts(req.query);

    res.render('pages/home', {
      pageTitle: 'Portal aukcyjny',
      products,
      filters: req.query,
    });
  } catch (error) {
    next(error);
  }
}

async function renderProduct(req, res, next) {
  try {
    const product = await getProductById(req.params.id);

    if (!product) {
      return next();
    }

    const orders = req.user ? await listOrdersForUser(req.user.id) : [];
    const userHasOrdered = orders.some((order) => order.productId === product.id);
    const reviews = await getReviewsForProduct(product.id);

    res.render('pages/product', {
      pageTitle: product.name,
      product: { ...product, reviews },
      userHasOrdered,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { renderHome, renderProduct };