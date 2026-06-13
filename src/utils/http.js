function parseCookies(cookieHeader) {
  return cookieHeader.split(';').reduce((cookies, chunk) => {
    const [rawKey, ...rawValue] = chunk.trim().split('=');

    if (!rawKey) {
      return cookies;
    }

    cookies[rawKey] = decodeURIComponent(rawValue.join('='));
    return cookies;
  }, {});
}

function getCookieUserId(req) {
  return req.cookies ? req.cookies.sid : null;
}

module.exports = { parseCookies, getCookieUserId };