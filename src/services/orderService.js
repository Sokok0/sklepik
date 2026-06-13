const { getCollections } = require('../db/mongo');
const { createId } = require('../utils/crypto');

async function createOrder(data) {
  const order = {
    id: createId('order'),
    userId: data.userId,
    productId: data.productId,
    status: 'nowe',
  };

  const { orders } = await getCollections();
  await orders.insertOne(order);
  return order;
}

async function listOrdersForUser(userId) {
  const { orders } = await getCollections();
  return orders.find({ userId }).sort({ _id: -1 }).toArray();
}

async function listOrdersForSeller(sellerId) {
  const { products, orders } = await getCollections();
  const sellerProductIds = (await products.find({ sellerId }).toArray()).map((product) => product.id);
  return orders.find({ productId: { $in: sellerProductIds } }).sort({ _id: -1 }).toArray();
}

module.exports = { createOrder, listOrdersForUser, listOrdersForSeller };