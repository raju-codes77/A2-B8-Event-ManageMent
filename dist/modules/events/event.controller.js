import { eventService } from "./event.service";
const createHttpError = (statusCode, message) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};
// Create Event
const createEvent = async (req, res, next) => {
    try {
        if (!req.user) {
            throw createHttpError(401, "Unauthorized");
        }
        const result = await eventService.createEvent(req.body, req.user.id);
        res.status(201).send({
            success: true,
            message: "Event created successfully",
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
// Get All Events
const getEvents = async (req, res, next) => {
    try {
        const search = typeof req.query.search === "string" ? req.query.search : undefined;
        const result = await eventService.getEvents(search);
        res.status(200).send({
            success: true,
            message: "Events retrieved successfully",
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
// Update Event
const updateEvent = async (req, res, next) => {
    try {
        if (!req.user) {
            throw createHttpError(401, "Unauthorized");
        }
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            throw createHttpError(400, "Invalid event id");
        }
        const result = await eventService.updateEvent(id, req.body, req.user.id);
        res.status(200).send({
            success: true,
            message: "Event updated successfully",
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
// Delete Event
const deleteEvent = async (req, res, next) => {
    try {
        if (!req.user) {
            throw createHttpError(401, "Unauthorized");
        }
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            throw createHttpError(400, "Invalid event id");
        }
        await eventService.deleteEvent(id, req.user.id);
        res.status(200).send({
            success: true,
            message: "Event deleted successfully",
            data: null,
        });
    }
    catch (error) {
        next(error);
    }
};
// Get Single Event by ID
const getEventById = async (req, res, next) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            throw createHttpError(400, "Invalid event id");
        }
        const result = await eventService.getEventById(id);
        res.status(200).send({
            success: true,
            message: "Event retrieved successfully",
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
export const eventController = {
    createEvent,
    getEvents,
    updateEvent,
    deleteEvent,
    getEventById,
};
//# sourceMappingURL=event.controller.js.map