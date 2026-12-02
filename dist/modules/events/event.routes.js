import { Router } from "express";
import { eventController } from "./event.controller";
import { authMiddleware } from "../../middlewares/auth.middleware";
const eventRouter = Router();
// Create Event - Organizer only
eventRouter.post("/", authMiddleware.verifyToken, authMiddleware.authorizedRoles("organizer"), eventController.createEvent);
// Get All Events - Public
eventRouter.get("/", eventController.getEvents);
// Update Event - Organizer only
eventRouter.patch("/:id", authMiddleware.verifyToken, authMiddleware.authorizedRoles("organizer"), eventController.updateEvent);
// Delete Event - Organizer only
eventRouter.delete("/:id", authMiddleware.verifyToken, authMiddleware.authorizedRoles("organizer"), eventController.deleteEvent);
// Get Single Event - Public
eventRouter.get("/:id", eventController.getEventById);
export default eventRouter;
//# sourceMappingURL=event.routes.js.map