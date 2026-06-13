const { getProductById, reactToProduct, addProductReview } = require('../services/productService');
const { createOrder, listOrdersForUser } = require('../services/orderService');

async function showDashboard(req, res, next) {
  try {
    const orders = await listOrdersForUser(req.user.id);

    res.render('pages/client-dashboard', {
      pageTitle: 'Panel klienta',
      orders,
    });
  } catch (error) {
    next(error);
  }
}

async function placeOrder(req, res, next) {
  try {
    await createOrder({ userId: req.user.id, productId: req.params.id });
    res.redirect(`/products/${req.params.id}?message=Zamówienie%20złożone`);
  } catch (error) {
    next(error);
  }
}

async function addReview(req, res, next) {
  try {
    await addProductReview(req.params.id, {
      userId: req.user.id,
      rating: Number(req.body.rating),
      comment: req.body.comment || req.body.text,
    });

    res.redirect(`/products/${req.params.id}?message=Opinia%20dodana`);
  } catch (error) {
    next(error);
  }
}

async function addReaction(req, res, next) {
  try {
    await reactToProduct(req.params.id, req.body.reaction, req.user.id);
    res.redirect(`/products/${req.params.id}?message=Ocena%20zapisana`);
  } catch (error) {
    next(error);
  }
}

module.exports = { showDashboard, placeOrder, addReview, addReaction };