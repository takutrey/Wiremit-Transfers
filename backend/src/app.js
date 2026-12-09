const express = require("express");
const swaggerUi = require("swagger-ui-express");
const corsMiddleware = require("./config/cors");
const swaggerSpec = require("./config/swagger");
const healthRoutes = require("./routes/health.routes");
const transferRoutes = require("./routes/transfer.routes");
const notFound = require("./middleware/not-found.middleware");
const errorHandler = require("./middleware/error.middleware");

const app = express();
app.use(corsMiddleware);
app.use(express.json());
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use("/health", healthRoutes);
app.use("/transfers", transferRoutes);
app.use("/customers", transferRoutes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
