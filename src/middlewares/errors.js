function notFound(req, res) {
  res.status(404).render('pages/error', {
    pageTitle: 'Nie znaleziono',
    errorMessage: 'Taka strona nie istnieje.',
  });
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  res.status(400).render('pages/error', {
    pageTitle: 'Błąd',
    errorMessage: error.message || 'Wystąpił błąd.',
  });
}

module.exports = { notFound, errorHandler };