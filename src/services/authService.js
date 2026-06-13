const { getCollections } = require('../db/mongo');
const { hashPassword, verifyPassword, createId } = require('../utils/crypto');

async function registerUser(data) {
  const email = String(data.email || '').trim().toLowerCase();
  const password = String(data.password || '');
  const name = String(data.name || '').trim();
  const role = data.role === 'seller' ? 'seller' : 'client';

  if (!name || !email || !password) {
    throw new Error('Uzupełnij wszystkie pola.');
  }

  const { users } = await getCollections();

  if (await users.findOne({ email })) {
    throw new Error('Użytkownik już istnieje.');
  }

  const user = {
    id: createId('user'),
    name,
    email,
    passwordHash: hashPassword(password),
    role,
  };

  await users.insertOne(user);
  return user;
}

async function loginUser(data) {
  const email = String(data.email || '').trim().toLowerCase();
  const password = String(data.password || '');
  const { users } = await getCollections();
  const user = await users.findOne({ email });

  if (!user || !verifyPassword(password, user.passwordHash)) {
    throw new Error('Nieprawidłowy e-mail lub hasło.');
  }

  return user;
}

async function getSessionUser(userId) {
  if (!userId) {
    return null;
  }

  const { users } = await getCollections();
  return users.findOne({ id: userId });
}

module.exports = {
  registerUser,
  loginUser,
  getSessionUser,
};