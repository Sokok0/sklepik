const { MongoClient } = require('mongodb');
const { createId, hashPassword } = require('../utils/crypto');

const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017';
const mongoDbName = process.env.MONGODB_DB || 'sklepik';
const connectionTimeoutMs = Number(process.env.MONGODB_TIMEOUT_MS || 1500);

const client = new MongoClient(mongoUri, { serverSelectionTimeoutMS: connectionTimeoutMs });

let dbPromise = null;
let fallbackCollections = null;

function createSeedState() {
  return {
    users: [
      {
        id: 'user_admin',
        name: 'Sprzedawca Demo',
        email: 'seller@demo.pl',
        passwordHash: hashPassword('seller123'),
        role: 'seller',
      },
      {
        id: 'user_client',
        name: 'Klient Demo',
        email: 'client@demo.pl',
        passwordHash: hashPassword('client123'),
        role: 'client',
      },
    ],
    products: [
      {
        id: 'product_1',
        sellerId: 'user_admin',
        name: 'Smartfon Aurora',
        description: 'Prosty telefon z dobrym aparatem i szybkim ładowaniem.',
        category: 'Elektronika',
        price: 1499,
        likes: 4,
        dislikes: 1,
      },
      {
        id: 'product_2',
        sellerId: 'user_admin',
        name: 'Słuchawki Studio',
        description: 'Wygodne słuchawki do pracy i nauki.',
        category: 'Elektronika',
        price: 299,
        likes: 2,
        dislikes: 0,
      },
    ],
    orders: [
      {
        id: 'order_1',
        userId: 'user_client',
        productId: 'product_2',
        status: 'nowe',
      },
    ],
    reviews: [
      {
        id: 'review_1',
        productId: 'product_1',
        userId: 'user_client',
        rating: 5,
        comment: 'Bardzo dobry zakup.',
      },
    ],
  };
}

function matchesQuery(document, query = {}) {
  return Object.entries(query).every(([key, value]) => {
    const currentValue = document[key];

    if (value && typeof value === 'object' && Array.isArray(value.$in)) {
      return value.$in.includes(currentValue);
    }

    return currentValue === value;
  });
}

function createCursor(items) {
  let currentItems = [...items];

  return {
    sort(sortSpec = {}) {
      const [field, direction] = Object.entries(sortSpec)[0] || [];

      if (field) {
        currentItems.sort((left, right) => {
          const leftValue = left[field];
          const rightValue = right[field];

          if (leftValue === rightValue) {
            return 0;
          }

          if (direction === -1) {
            return leftValue < rightValue ? 1 : -1;
          }

          return leftValue > rightValue ? 1 : -1;
        });
      }

      return this;
    },
    toArray() {
      return Promise.resolve([...currentItems]);
    },
  };
}

function createCollection(items) {
  return {
    createIndex() {
      return Promise.resolve();
    },
    countDocuments(query = {}) {
      return Promise.resolve(items.filter((item) => matchesQuery(item, query)).length);
    },
    find(query = {}) {
      return createCursor(items.filter((item) => matchesQuery(item, query)));
    },
    findOne(query = {}) {
      return Promise.resolve(items.find((item) => matchesQuery(item, query)) || null);
    },
    insertOne(document) {
      items.push(document);
      return Promise.resolve({ acknowledged: true, insertedId: document.id || createId('doc') });
    },
    insertMany(documents) {
      items.push(...documents);
      return Promise.resolve({ acknowledged: true, insertedCount: documents.length });
    },
    updateOne(filter, update) {
      const document = items.find((item) => matchesQuery(item, filter));

      if (!document) {
        return Promise.resolve({ acknowledged: true, matchedCount: 0, modifiedCount: 0 });
      }

      if (update && update.$set) {
        Object.assign(document, update.$set);
      }

      return Promise.resolve({ acknowledged: true, matchedCount: 1, modifiedCount: 1 });
    },
    deleteOne(filter) {
      const index = items.findIndex((item) => matchesQuery(item, filter));

      if (index === -1) {
        return Promise.resolve({ acknowledged: true, deletedCount: 0 });
      }

      items.splice(index, 1);
      return Promise.resolve({ acknowledged: true, deletedCount: 1 });
    },
    deleteMany(filter) {
      let deletedCount = 0;

      for (let index = items.length - 1; index >= 0; index -= 1) {
        if (matchesQuery(items[index], filter)) {
          items.splice(index, 1);
          deletedCount += 1;
        }
      }

      return Promise.resolve({ acknowledged: true, deletedCount });
    },
  };
}

function createFallbackDatabase() {
  const state = createSeedState();

  return {
    collection(name) {
      if (!state[name]) {
        state[name] = [];
      }

      return createCollection(state[name]);
    },
  };
}

async function seedDatabase(db) {
  const users = db.collection('users');
  const products = db.collection('products');
  const orders = db.collection('orders');
  const reviews = db.collection('reviews');

  await Promise.all([
    users.createIndex({ email: 1 }, { unique: true }),
    users.createIndex({ id: 1 }, { unique: true }),
    products.createIndex({ id: 1 }, { unique: true }),
    products.createIndex({ sellerId: 1 }),
    orders.createIndex({ id: 1 }, { unique: true }),
    orders.createIndex({ userId: 1 }),
    orders.createIndex({ productId: 1 }),
    reviews.createIndex({ id: 1 }, { unique: true }),
    reviews.createIndex({ productId: 1 }),
  ]);

  if ((await users.countDocuments()) === 0) {
    await users.insertMany(createSeedState().users);
  }

  if ((await products.countDocuments()) === 0) {
    await products.insertMany(createSeedState().products);
  }

  if ((await orders.countDocuments()) === 0) {
    await orders.insertOne(createSeedState().orders[0]);
  }

  if ((await reviews.countDocuments()) === 0) {
    await reviews.insertOne(createSeedState().reviews[0]);
  }
}

async function getDb() {
  if (fallbackCollections) {
    return fallbackCollections;
  }

  if (!dbPromise) {
    dbPromise = client
      .connect()
      .then(async () => {
        const db = client.db(mongoDbName);
        await seedDatabase(db);
        return db;
      })
      .catch((error) => {
        console.warn(`MongoDB niedostępne, uruchamiam tryb pamięciowy: ${error.message}`);
        fallbackCollections = createFallbackDatabase();
        return fallbackCollections;
      });
  }

  return dbPromise;
}

async function getCollections() {
  const db = await getDb();

  return {
    users: db.collection('users'),
    products: db.collection('products'),
    orders: db.collection('orders'),
    reviews: db.collection('reviews'),
  };
}

async function closeMongo() {
  if (client.topology) {
    await client.close();
  }

  dbPromise = null;
  fallbackCollections = null;
}

module.exports = {
  getDb,
  getCollections,
  closeMongo,
};