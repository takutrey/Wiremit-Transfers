const db = require("../models");

async function getHealth() {
  await db.sequelize.authenticate();
  return { status: "ok" };
}

module.exports = { getHealth };
