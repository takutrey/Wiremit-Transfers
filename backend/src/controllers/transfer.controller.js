const transferService = require("../services/transfer.service");
const ApiError = require("../utils/api-error");

async function createTransfer(req, res, next) {
  try {
    const idempotencyKey = req.get("Idempotency-Key");
    if (!idempotencyKey || !idempotencyKey.trim()) {
      throw new ApiError(400, "Idempotency-Key header is required");
    }
    const transfer = await transferService.createTransfer(req.body, idempotencyKey.trim());
    res.status(201).json({ success: true, data: transfer });
  } catch (error) {
    next(error);
  }
}

async function getTransfer(req, res, next) {
  try {
    res.status(200).json({ success: true, data: await transferService.getTransfer(req.params.id) });
  } catch (error) {
    next(error);
  }
}

async function cancelTransfer(req, res, next) {
  try {
    res.status(200).json({ success: true, data: await transferService.cancelTransfer(req.params.id) });
  } catch (error) {
    next(error);
  }
}

async function getCustomerTransfers(req, res, next) {
  try {
    res.status(200).json({
      success: true,
      data: await transferService.getCustomerTransfers(req.params.id, req.validatedStatus),
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { createTransfer, getTransfer, cancelTransfer, getCustomerTransfers };
