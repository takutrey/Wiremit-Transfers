const sequelize = require("../config/database");
const { Sequelize } = require("sequelize");

const db = { sequelize, Sequelize };
db.Customer = require("./customer.model")(sequelize);
db.Recipient = require("./recipient.model")(sequelize);
db.Transfer = require("./transfer.model")(sequelize);

db.Customer.hasMany(db.Recipient, { foreignKey: "customerId", as: "recipients" });
db.Recipient.belongsTo(db.Customer, { foreignKey: "customerId", as: "customer" });
db.Customer.hasMany(db.Transfer, { foreignKey: "customerId", as: "transfers" });
db.Transfer.belongsTo(db.Customer, { foreignKey: "customerId", as: "customer" });
db.Recipient.hasMany(db.Transfer, { foreignKey: "recipientId", as: "transfers" });
db.Transfer.belongsTo(db.Recipient, { foreignKey: "recipientId", as: "recipient" });

module.exports = db;
