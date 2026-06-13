const { registerUser, loginUser } = require('../services/authService');
const { signUserId } = require('../utils/crypto');

function showLogin(req, res) {
  res.render('pages/login', { pageTitle: 'Logowanie' });
}

function showRegister(req, res) {
  res.render('pages/register', { pageTitle: 'Rejestracja' });
}

async function login(req, res, next) {
  try {
    const user = await loginUser(req.body);
    res.cookie('sid', signUserId(user.id), { httpOnly: true, sameSite: 'lax' });
    res.redirect(user.role === 'seller' ? '/seller/dashboard' : '/client/dashboard');
  } catch (error) {
    next(error);
  }
}

async function register(req, res, next) {
  try {
    const user = await registerUser(req.body);
    res.cookie('sid', signUserId(user.id), { httpOnly: true, sameSite: 'lax' });
    res.redirect(user.role === 'seller' ? '/seller/dashboard' : '/client/dashboard');
  } catch (error) {
    next(error);
  }
}

function logout(req, res) {
  res.clearCookie('sid');
  res.redirect('/');
}

module.exports = { showLogin, showRegister, login, register, logout };