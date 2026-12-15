import express from "express";
import { createReservation, getMyReservations, getAllReservations, getReservationById, updateReservationStatus, cancelReservation } from "../controllers/reservationController.js";
import { authMiddleware, staffOrAdminMiddleware } from "../middleware/middleware.js";

const router = express.Router();
router.post("/", authMiddleware, createReservation);
router.get("/my-reservations", authMiddleware, getMyReservations);
router.get("/", authMiddleware, staffOrAdminMiddleware, getAllReservations);
router.get("/:id", authMiddleware, getReservationById);
router.put("/:id/cancel", authMiddleware, cancelReservation);
router.put("/:id/status", authMiddleware, staffOrAdminMiddleware, updateReservationStatus);
export default router;
