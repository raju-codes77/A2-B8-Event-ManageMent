import { Router } from "express";
import { eventController } from "./event.controller";
import { authMiddleware } from "../../middlewares/auth.middleware";
const eventRouter=Router();

eventRouter.post("/",authMiddleware.authorizedRoles("organizer"),eventController.createEvent);
eventRouter.get("/",authMiddleware.verifyToken,authMiddleware.authorizedRoles("organizer","attendee"),eventController.getEvents);
eventRouter.patch("/:id",eventController.updateEvent);
eventRouter.delete("/:id",eventController.deleteEvent);
eventRouter.get("/:id",eventController.getEventById);

export default eventRouter;