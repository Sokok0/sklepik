const express = require('express');
const path = require('path');
const { attachUser } = require('./middlewares/attachUser');
const { notFound, errorHandler } = require('./middlewares/errors');
const routes = require('./routes');

function createApp() {
  const app = express();

  app.set('view engine', 'ejs');
  app.set('views', path.join(__dirname, '..', 'views'));

  app.use(express.urlencoded({ extended: false }));
  app.use(express.static(path.join(__dirname, '..', 'public')));
  app.use(attachUser);

  app.use((req, res, next) => {
    res.locals.currentUser = req.user || null;
    res.locals.pageTitle = 'Sklepik';
    res.locals.message = req.query.message || '';
    next();
  });

  app.use(routes);
  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };