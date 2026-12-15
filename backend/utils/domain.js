export const normalizeEmail = (email = "") => email.trim().toLowerCase();

export const escapeRegex = (value = "") =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const getPagination = (query = {}) => {
  const page = Math.max(Number.parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(Number.parseInt(query.limit, 10) || 20, 1), 100);
  return { page, limit, skip: (page - 1) * limit };
};

export const getCartTotals = (items = []) =>
  items.reduce(
    (totals, item) => {
      const quantity = Number(item.quantity) || 0;
      const price = Number(item.food?.price) || 0;
      totals.totalItems += quantity;
      totals.subtotal += price * quantity;
      return totals;
    },
    { totalItems: 0, subtotal: 0 }
  );

const ORDER_TRANSITIONS = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["preparing", "cancelled"],
  preparing: ["ready"],
  ready: ["delivered"],
  delivered: [],
  cancelled: [],
};

export const canTransitionOrderStatus = (currentStatus, nextStatus) =>
  ORDER_TRANSITIONS[currentStatus]?.includes(nextStatus) ?? false;

export const isValidTime = (value = "") =>
  /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);
