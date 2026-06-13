const { getCollections } = require('../db/mongo');
const { createId } = require('../utils/crypto');

async function listProducts(filters = {}) {
  const query = String(filters.query || '').trim().toLowerCase();
  const category = String(filters.category || '').trim().toLowerCase();
  const sort = String(filters.sort || '').trim();
  const { products, users, reviews } = await getCollections();

  const [productList, sellerList] = await Promise.all([
    products.find({}).toArray(),
    users.find({ role: 'seller' }).toArray(),
  ]);

  const sellerMap = new Map(sellerList.map((seller) => [seller.id, seller.name]));
  const reviewDocs = await reviews.find({}).toArray();

  const results = productList.filter((product) => {
    const matchesQuery = !query || product.name.toLowerCase().includes(query) || product.description.toLowerCase().includes(query);
    const matchesCategory = !category || product.category.toLowerCase() === category;

    return matchesQuery && matchesCategory;
  });

  if (sort === 'price-asc') {
    return [...results].sort((left, right) => left.price - right.price);
  }

  if (sort === 'price-desc') {
    return [...results].sort((left, right) => right.price - left.price);
  }

  return results.map((product) => ({
    ...product,
    sellerName: sellerMap.get(product.sellerId) || 'Nieznany sprzedawca',
    averageRating: getAverageRating(reviewDocs.filter((review) => review.productId === product.id)),
  }));
}

async function listProductsBySeller(sellerId) {
  const { products, reviews, users } = await getCollections();
  const [productList, seller, reviewDocs] = await Promise.all([
    products.find({ sellerId }).toArray(),
    users.findOne({ id: sellerId }),
    reviews.find({}).toArray(),
  ]);

  return productList.map((product) => ({
    ...product,
    sellerName: seller ? seller.name : 'Nieznany sprzedawca',
    averageRating: getAverageRating(reviewDocs.filter((review) => review.productId === product.id)),
  }));
}

async function getProductById(id) {
  const { products, users, reviews } = await getCollections();
  const product = await products.findOne({ id });

  if (!product) {
    return null;
  }

  const [seller, reviewDocs] = await Promise.all([
    users.findOne({ id: product.sellerId }),
    reviews.find({ productId: product.id }).toArray(),
  ]);

  return {
    ...product,
    sellerName: seller ? seller.name : 'Nieznany sprzedawca',
    reviews: reviewDocs,
    averageRating: getAverageRating(reviewDocs),
  };
}

async function createProduct(data) {
  const product = {
    id: createId('product'),
    sellerId: data.sellerId,
    name: String(data.name || '').trim(),
    description: String(data.description || '').trim(),
    category: String(data.category || '').trim(),
    price: Number(data.price || 0),
    likes: 0,
    dislikes: 0,
    reviews: [],
  };

  if (!product.name || !product.description || !product.category || !product.price) {
    throw new Error('Uzupełnij wszystkie pola produktu.');
  }

  const { products } = await getCollections();
  await products.insertOne(product);
  return product;
}

async function updateProductById(id, sellerId, data) {
  const { products } = await getCollections();
  const product = await products.findOne({ id });

  if (!product || product.sellerId !== sellerId) {
    throw new Error('Brak dostępu do produktu.');
  }

  const updatedProduct = {
    ...product,
    name: String(data.name || '').trim(),
    description: String(data.description || '').trim(),
    category: String(data.category || '').trim(),
    price: Number(data.price || 0),
  };

  await products.updateOne({ id }, { $set: updatedProduct });
  return updatedProduct;
}

async function deleteProductById(id, sellerId) {
  const { products, reviews, orders } = await getCollections();
  const product = await products.findOne({ id });

  if (!product || product.sellerId !== sellerId) {
    throw new Error('Brak dostępu do produktu.');
  }

  await Promise.all([
    products.deleteOne({ id }),
    reviews.deleteMany({ productId: id }),
    orders.deleteMany({ productId: id }),
  ]);
}

async function reactToProduct(id, reaction, userId) {
  const { products } = await getCollections();
  const product = await products.findOne({ id });

  if (!product) {
    throw new Error('Nie znaleziono produktu.');
  }

  const update = {};

  if (reaction === 'like') {
    update.likes = (product.likes || 0) + 1;
  } else if (reaction === 'dislike') {
    update.dislikes = (product.dislikes || 0) + 1;
  } else {
    throw new Error('Nieprawidłowa reakcja.');
  }

  await products.updateOne({ id }, { $set: update });
  return { ...product, ...update, userId };
}

async function addProductReview(id, review) {
  const { products, reviews } = await getCollections();
  const product = await products.findOne({ id });

  if (!product) {
    throw new Error('Nie znaleziono produktu.');
  }

  const rating = Number(review.rating);
  const comment = String(review.comment || '').trim();

  if (!rating || rating < 1 || rating > 5 || !comment) {
    throw new Error('Dodaj ocenę i komentarz.');
  }

  const reviewDoc = {
    id: createId('review'),
    userId: review.userId,
    productId: id,
    rating,
    comment,
  };

  await reviews.insertOne(reviewDoc);
  return reviewDoc;
}

function getAverageRating(reviewDocs) {
  if (!reviewDocs.length) {
    return 0;
  }

  const total = reviewDocs.reduce((sum, review) => sum + Number(review.rating || 0), 0);
  return Math.round((total / reviewDocs.length) * 10) / 10;
}

async function getReviewsForProduct(productId) {
  const { reviews } = await getCollections();
  return reviews.find({ productId }).sort({ _id: -1 }).toArray();
}

async function getReviewsForSeller(sellerId) {
  const { products, reviews } = await getCollections();
  const sellerProducts = await products.find({ sellerId }).toArray();
  const productIds = sellerProducts.map((product) => product.id);
  return reviews.find({ productId: { $in: productIds } }).sort({ _id: -1 }).toArray();
}

module.exports = {
  listProducts,
  listProductsBySeller,
  getProductById,
  createProduct,
  updateProductById,
  deleteProductById,
  reactToProduct,
  addProductReview,
  getReviewsForProduct,
  getReviewsForSeller,
  getAverageRating,
};