const healthService = require("../services/health.service");

async function getHealth(req, res, next) {
  try {
    res.status(200).json(await healthService.getHealth());
  } catch (error) {
    next(error);
  }
}

module.exports = { getHealth };
