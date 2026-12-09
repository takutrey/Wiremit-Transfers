const app = require("./app");
const db = require("./models");
const { port } = require("./config/environment");

db.sequelize.authenticate()
  .then(() => {
    app.listen(port, () => console.log(`Wiremit API listening on port ${port}`));
  })
  .catch((error) => {
    console.error("Unable to connect to PostgreSQL:", error.message);
    process.exit(1);
  });
