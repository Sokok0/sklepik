const { createApp } = require('./app');
const { getDb } = require('./db/mongo');

async function startServer() {
  await getDb();
  const app = createApp();
  const port = process.env.PORT || 3000;

  return app.listen(port, () => {
    console.log(`Sklepik działa na porcie ${port}`);
  });
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}

module.exports = { startServer };