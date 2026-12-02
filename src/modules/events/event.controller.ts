
import { RequestHandler } from "express";
import { eventService } from "./event.service";

// Create Event
const createEvent: RequestHandler = async (req, res, next) => {
  try {
    const result = await eventService.createEvent(req.body);

    res.status(201).send({
      success: true,
      message: "Event created successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Get All Events
const getEvents: RequestHandler = async (req, res, next) => {
  try {
    const result = await eventService.getEvents(
      req.query.search as string
    );

    res.status(200).send({
      success: true,
      message: "Events retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Update Event
const updateEvent: RequestHandler = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const result = await eventService.updateEvent(id, req.body);

    res.status(200).send({
      success: true,
      message: "Event updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Delete Event
const deleteEvent: RequestHandler = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const result = await eventService.deleteEvent(id);

    res.status(200).send({
      success: true,
      message: "Event deleted successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Get Single Event by ID
const getEventById: RequestHandler = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const result = await eventService.getEventById(id);

    res.status(200).send({
      success: true,
      message: "Event retrieved successfully",
      data: result,
    });
  } catch (error) {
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
