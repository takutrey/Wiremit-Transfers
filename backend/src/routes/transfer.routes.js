const express = require("express");
const controller = require("../controllers/transfer.controller");
const validateBody = require("../middleware/validate.middleware");
const { createTransferSchema, statusSchema } = require("../validators/transfer.validator");
const ApiError = require("../utils/api-error");

const router = express.Router();

/**
 * @swagger
 * /transfers:
 *   post:
 *     summary: Create a transfer
 *     parameters:
 *       - in: header
 *         name: Idempotency-Key
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [customerId, recipientId, amount]
 *             properties:
 *               customerId: { type: string, format: uuid }
 *               recipientId: { type: string, format: uuid }
 *               amount: { type: number, example: 100 }
 *     responses:
 *       201: { description: Transfer created }
 *       400: { description: Validation error }
 *       404: { description: Customer or recipient not found }
 *       409: { description: Idempotency conflict }
 */
router.post("/", validateBody(createTransferSchema), controller.createTransfer);

/**
 * @swagger
 * /transfers/{id}:
 *   get:
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Transfer found }
 *       404: { description: Transfer not found }
 */
router.get("/:id", controller.getTransfer);

/**
 * @swagger
 * /transfers/{id}/cancel:
 *   patch:
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Transfer cancelled }
 *       404: { description: Transfer not found }
 *       409: { description: Transfer is not cancellable }
 */
router.patch("/:id/cancel", controller.cancelTransfer);

router.get("/customers/:id/transfers", (req, res, next) => {
  if (req.query.status !== undefined) {
    const result = statusSchema.safeParse(req.query.status);
    if (!result.success) {
      return next(new ApiError(400, "Invalid transfer status"));
    }
    req.validatedStatus = result.data;
  }
  next();
}, controller.getCustomerTransfers);

module.exports = router;
