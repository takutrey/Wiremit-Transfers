const { Sequelize } = require("sequelize");
const environment = require("./environment");

const databaseName =
  environment.nodeEnv === "test"
    ? `${environment.db.name}_test`
    : environment.db.name;

const sequelize = new Sequelize(databaseName, environment.db.user, environment.db.password, {
  host: environment.db.host,
  port: environment.db.port,
  dialect: "postgres",
  logging: false,
  pool: { max: 10, min: 2, acquire: 30000, idle: 10000 },
});

module.exports = sequelize;
