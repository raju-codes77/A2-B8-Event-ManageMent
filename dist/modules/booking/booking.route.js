import { Router } from "express";
import { bookingController } from "./booking.controller";
import { authMiddleware } from "../../middlewares/auth.middleware";
const bookingRouter = Router();
//create booking
bookingRouter.post("/", authMiddleware.verifyToken, authMiddleware.authorizedRoles("organizer", "attendee"), bookingController.createBooking);
//get user bookings
bookingRouter.get("/", authMiddleware.verifyToken, authMiddleware.authorizedRoles("organizer", "attendee"), bookingController.getBookings);
//cancel booking
bookingRouter.patch("/:id/cancel", authMiddleware.verifyToken, authMiddleware.authorizedRoles("organizer", "attendee"), bookingController.cancelBooking);
export default bookingRouter;
//# sourceMappingURL=booking.route.js.map