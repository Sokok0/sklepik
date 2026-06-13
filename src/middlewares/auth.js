function requireAuth(req, res, next) {
  if (!req.user) {
    return res.redirect('/auth/login?message=Zaloguj%20się%20najpierw');
  }

  next();
}

function requireRole(role) {
  return (req, res, next) => {
    if (!req.user || req.user.role !== role) {
      return res.status(403).render('pages/error', {
        pageTitle: 'Brak dostępu',
        errorMessage: 'Nie masz dostępu do tej sekcji.',
      });
    }

    next();
  };
}

module.exports = { requireAuth, requireRole };