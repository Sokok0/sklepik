const { getSessionUser } = require('../services/authService');
const { parseCookies } = require('../utils/http');
const { verifyUserId } = require('../utils/crypto');

async function attachUser(req, res, next) {
  const cookies = parseCookies(req.headers.cookie || '');
  req.cookies = cookies;
  const userId = verifyUserId(cookies.sid);
  req.user = await getSessionUser(userId);
  next();
}

module.exports = { attachUser };