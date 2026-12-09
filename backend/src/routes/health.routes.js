const express = require("express");
const controller = require("../controllers/health.controller");
const router = express.Router();

/**
 * @swagger
 * /health:
 *   get:
 *     summary: Check API and database health
 *     responses:
 *       200:
 *         description: Database available
 *       503:
 *         description: Database unavailable
 */
router.get("/", controller.getHealth);

module.exports = router;
