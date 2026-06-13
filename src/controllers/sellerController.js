const {
  createProduct,
  deleteProductById,
  getProductById,
  listProductsBySeller,
  updateProductById,
  getReviewsForSeller,
} = require('../services/productService');
const { listOrdersForSeller } = require('../services/orderService');

async function showDashboard(req, res, next) {
  try {
    const products = await listProductsBySeller(req.user.id);
    const orders = await listOrdersForSeller(req.user.id);
    const reviews = await getReviewsForSeller(req.user.id);

    res.render('pages/seller-dashboard', {
      pageTitle: 'Panel sprzedawcy',
      products,
      orders,
      reviews,
    });
  } catch (error) {
    next(error);
  }
}

function showNewProductForm(req, res) {
  res.render('pages/product-form', {
    pageTitle: 'Nowy produkt',
    product: null,
    action: '/seller/products',
  });
}

async function createProductHandler(req, res, next) {
  try {
    await createProduct({ ...req.body, sellerId: req.user.id });
    res.redirect('/seller/dashboard?message=Produkt%20dodany');
  } catch (error) {
    next(error);
  }
}

async function showEditProductForm(req, res, next) {
  const product = await getProductById(req.params.id);

  if (!product || product.sellerId !== req.user.id) {
    return next();
  }

  res.render('pages/product-form', {
    pageTitle: 'Edycja produktu',
    product,
    action: `/seller/products/${product.id}/edit`,
  });
}

async function updateProduct(req, res, next) {
  try {
    await updateProductById(req.params.id, req.user.id, req.body);
    res.redirect('/seller/dashboard?message=Produkt%20zapisany');
  } catch (error) {
    next(error);
  }
}

async function deleteProduct(req, res, next) {
  try {
    await deleteProductById(req.params.id, req.user.id);
    res.redirect('/seller/dashboard?message=Produkt%20usunięty');
  } catch (error) {
    next(error);
  }
}

module.exports = {
  showDashboard,
  showNewProductForm,
  createProduct: createProductHandler,
  showEditProductForm,
  updateProduct,
  deleteProduct,
};