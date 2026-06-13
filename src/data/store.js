const { hashPassword } = require('../utils/crypto');

const store = {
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
      reviews: [],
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
      reviews: [],
    },
  ],
  orders: [],
  sessions: new Map(),
};

module.exports = store;