import Reservation from "../models/reservation.js";
import { getPagination, isValidTime } from "../utils/domain.js";
import httpError from "../utils/httpError.js";
import sendEmail from "../utils/sendEmail.js";

const notify = (to, subject, html) => {
  if (to) sendEmail(to, subject, html).catch(error => console.error("Reservation email failed:", error.message));
};

const createReservation = async (req, res, next) => {
  try {
    const customerName = String(req.body.customerName || req.user.username || "").trim();
    const phone = String(req.body.phone || req.user.phone || "").trim();
    const guests = Number(req.body.guests);
    const dateValue = String(req.body.reservationDate || req.body.date || "");
    const time = String(req.body.reservationTime || req.body.time || "");

    if (!customerName || !phone || !dateValue || !time) throw httpError(400, "Name, phone, date and time are required");
    if (!Number.isInteger(guests) || guests < 1 || guests > 20) throw httpError(400, "Guests must be between 1 and 20");
    if (!isValidTime(time)) throw httpError(400, "Time must use 24-hour HH:mm format");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateValue)) throw httpError(400, "Date must use YYYY-MM-DD format");

    const reservationDate = new Date(dateValue + "T00:00:00.000Z");
    if (Number.isNaN(reservationDate.getTime()) || reservationDate.toISOString().slice(0, 10) !== dateValue) {
      throw httpError(400, "Please provide a valid reservation date");
    }
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const lastAllowedDate = new Date(today);
    lastAllowedDate.setUTCDate(lastAllowedDate.getUTCDate() + 90);
    if (reservationDate < today || reservationDate > lastAllowedDate) {
      throw httpError(400, "Reservations must be within the next 90 days");
    }

    const existing = await Reservation.countDocuments({
      reservationDate,
      reservationTime: time,
      status: { $in: ["pending", "confirmed"] },
    });
    const capacity = Math.max(Number.parseInt(process.env.MAX_RESERVATIONS_PER_SLOT || "10", 10), 1);
    if (existing >= capacity) throw httpError(409, "This reservation time is fully booked");

    const duplicate = await Reservation.findOne({
      user: req.user._id,
      reservationDate,
      reservationTime: time,
      status: { $ne: "cancelled" },
    });
    if (duplicate) throw httpError(409, "You already have a reservation for this date and time");

    const reservation = await Reservation.create({
      user: req.user._id,
      customerName,
      phone,
      guests,
      reservationDate,
      reservationTime: time,
      specialRequests: String(req.body.specialRequests || "").trim(),
    });

    notify(req.user.email, "DineFlow reservation received", "<p>Your table reservation request for " + dateValue + " at " + time + " has been received.</p>");
    res.status(201).json({ success: true, message: "Reservation request submitted successfully", reservation });
  } catch (error) { next(error); }
};

const getMyReservations = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const [reservations, total] = await Promise.all([
      Reservation.find({ user: req.user._id }).sort({ reservationDate: -1, reservationTime: -1 }).skip(skip).limit(limit),
      Reservation.countDocuments({ user: req.user._id }),
    ]);
    res.status(200).json({ success: true, reservations, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) { next(error); }
};

const getAllReservations = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.date) {
      const date = new Date(String(req.query.date) + "T00:00:00.000Z");
      if (Number.isNaN(date.getTime())) throw httpError(400, "Invalid date filter");
      filter.reservationDate = date;
    }
    const [reservations, total] = await Promise.all([
      Reservation.find(filter).populate("user", "username email").sort({ reservationDate: 1, reservationTime: 1 }).skip(skip).limit(limit),
      Reservation.countDocuments(filter),
    ]);
    res.status(200).json({ success: true, reservations, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) { next(error); }
};

const getReservationById = async (req, res, next) => {
  try {
    const reservation = await Reservation.findById(req.params.id).populate("user", "username email");
    if (!reservation) throw httpError(404, "Reservation not found");
    const ownerId = reservation.user._id ? reservation.user._id.toString() : reservation.user.toString();
    if (ownerId !== req.user._id.toString() && !["admin", "staff"].includes(req.user.role)) {
      throw httpError(403, "You cannot access this reservation");
    }
    res.status(200).json({ success: true, reservation });
  } catch (error) { next(error); }
};

const updateReservationStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!["confirmed", "cancelled", "completed"].includes(status)) throw httpError(400, "Invalid reservation status");
    const reservation = await Reservation.findById(req.params.id).populate("user", "email");
    if (!reservation) throw httpError(404, "Reservation not found");
    if (reservation.status === "cancelled" || reservation.status === "completed") {
      throw httpError(400, "This reservation is already closed");
    }
    const allowed = reservation.status === "pending"
      ? ["confirmed", "cancelled"]
      : ["completed", "cancelled"];
    if (!allowed.includes(status)) throw httpError(400, "Reservation status cannot change from " + reservation.status + " to " + status);
    reservation.status = status;
    await reservation.save();
    notify(reservation.user.email, "DineFlow reservation update", "<p>Your reservation status is now <strong>" + status + "</strong>.</p>");
    res.status(200).json({ success: true, message: "Reservation status updated successfully", reservation });
  } catch (error) { next(error); }
};

const cancelReservation = async (req, res, next) => {
  try {
    const reservation = await Reservation.findById(req.params.id).populate("user", "email");
    if (!reservation) throw httpError(404, "Reservation not found");
    const ownerId = reservation.user._id ? reservation.user._id.toString() : reservation.user.toString();
    if (ownerId !== req.user._id.toString() && !["admin", "staff"].includes(req.user.role)) {
      throw httpError(403, "You cannot cancel this reservation");
    }
    if (["cancelled", "completed"].includes(reservation.status)) throw httpError(400, "This reservation is already closed");
    reservation.status = "cancelled";
    await reservation.save();
    notify(reservation.user.email, "DineFlow reservation cancelled", "<p>Your table reservation has been cancelled.</p>");
    res.status(200).json({ success: true, message: "Reservation cancelled successfully", reservation });
  } catch (error) { next(error); }
};

export { createReservation, getMyReservations, getAllReservations, getReservationById, updateReservationStatus, cancelReservation };
