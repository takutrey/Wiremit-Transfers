const { Op, UniqueConstraintError } = require("sequelize");
const db = require("../models");
const ApiError = require("../utils/api-error");
const { calculateFee } = require("../utils/fee-calculator");

function normalizeTransfer(transfer) {
  const value = transfer.toJSON ? transfer.toJSON() : transfer;
  return { ...value, amount: Number(value.amount), fee: Number(value.fee), total: Number(value.total) };
}

function payloadMatches(transfer, payload) {
  return transfer.recipientId === payload.recipientId &&
    Number(transfer.amount) === payload.amount;
}

async function createTransfer(payload, idempotencyKey) {
  const transaction = await db.sequelize.transaction();
  try {
    const customer = await db.Customer.findByPk(payload.customerId, { transaction, lock: transaction.LOCK.UPDATE });
    if (!customer) throw new ApiError(404, "Customer not found");

    const recipient = await db.Recipient.findOne({
      where: { id: payload.recipientId, customerId: payload.customerId },
      transaction,
    });
    if (!recipient) throw new ApiError(404, "Recipient not found or does not belong to the customer");

    let existing;
    try {
      existing = await db.Transfer.findOne({
        where: { customerId: payload.customerId, idempotencyKey },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
    } catch (error) {
      throw error;
    }

    if (existing) {
      if (!payloadMatches(existing, payload)) throw new ApiError(409, "Idempotency key has already been used with different transfer details");
      await transaction.commit();
      return normalizeTransfer(existing);
    }

    let fee;
    try {
      fee = calculateFee(payload.amount);
    } catch (error) {
      throw new ApiError(400, error.message);
    }

    const created = await db.Transfer.create({
      customerId: payload.customerId,
      recipientId: payload.recipientId,
      amount: fee.amount,
      fee: fee.fee,
      total: fee.total,
      status: "PENDING",
      idempotencyKey,
    }, { transaction });

    await transaction.commit();
    return normalizeTransfer(created);
  } catch (error) {
    await transaction.rollback();
    if (error instanceof UniqueConstraintError) {
      const existing = await db.Transfer.findOne({
        where: { customerId: payload.customerId, idempotencyKey },
      });
      if (existing) {
        if (!payloadMatches(existing, payload)) throw new ApiError(409, "Idempotency key has already been used with different transfer details");
        return normalizeTransfer(existing);
      }
    }
    throw error;
  }
}

async function getTransfer(id) {
  const transfer = await db.Transfer.findByPk(id);
  if (!transfer) throw new ApiError(404, "Transfer not found");
  return normalizeTransfer(transfer);
}

async function cancelTransfer(id) {
  const transaction = await db.sequelize.transaction();
  try {
    const existing = await db.Transfer.findByPk(id, { transaction });
    if (!existing) throw new ApiError(404, "Transfer not found");

    const [updatedCount] = await db.Transfer.update(
      { status: "CANCELLED" },
      { where: { id, status: "PENDING" }, transaction },
    );
    if (updatedCount === 0) throw new ApiError(409, "Transfer cannot be cancelled");

    await transaction.commit();
    const cancelled = await db.Transfer.findByPk(id);
    return normalizeTransfer(cancelled);
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
}

async function getCustomerTransfers(customerId, status) {
  const customer = await db.Customer.findByPk(customerId);
  if (!customer) throw new ApiError(404, "Customer not found");

  const where = { customerId };
  if (status) where.status = status;
  const transfers = await db.Transfer.findAll({
    where,
    order: [["createdAt", "DESC"]],
  });
  return transfers.map(normalizeTransfer);
}

module.exports = { createTransfer, getTransfer, cancelTransfer, getCustomerTransfers };
