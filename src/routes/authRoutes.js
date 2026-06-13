const express = require('express');
const {
  showLogin,
  showRegister,
  login,
  register,
  logout,
} = require('../controllers/authController');

const authRouter = express.Router();

authRouter.get('/login', showLogin);
authRouter.get('/register', showRegister);
authRouter.post('/login', login);
authRouter.post('/register', register);
authRouter.post('/logout', logout);

module.exports = { authRouter };