
import { RequestHandler } from "express";
import { bookingService } from "./booking.service";

//create booking
const createBooking: RequestHandler = async (req, res) => {
       if (!req.user) {
       res.status(401).send({
              success: false,
              message: "Unauthorized",
       });
       return;
}
       try {
              const result = await bookingService.createBooking(req.body, req.user.id);

              res.status(201).send({
                     success: true,
                     message: "Booking created successfully",
                     data: result,
              });

       } catch (error) {
              const message = error instanceof Error ? error.message : "something went wrong";

              let statusCode = 500;

              if (
                     message === "Invalid event_id or tickets_booked" ||
                     message === "Cannot book tickets for past events" ||
                     message === "Not enough available seats"
              ) {
                     statusCode = 400;
              } else if (message === "Event not found") {
                     statusCode = 404;
              } else if (message === "Organizer cannot book tickets for their own event") {
                     statusCode = 403;
              }

              res.status(statusCode).send({
                     success: false,
                     message,
                     data: error,
              });
       }
};

//get booking
const getBookings: RequestHandler = async (req, res) => {
       if (!req.user) {
       res.status(401).send({
              success: false,
              message: "Unauthorized",
       });
       return;
}
       try {
              const result = await bookingService.getBookings(req.user.id);

              res.status(200).send({
                     success: true,
                     message: "Bookings retrieved successfully",
                     data: result,
              });

       } catch (error) {
              res.status(500).send({
                     success: false,
                     message: error instanceof Error ? error.message : "something went wrong",
                     data: error,
              });
       }
};

//cancel booking
const cancelBooking: RequestHandler = async (req, res) => {
       if (!req.user) {
       res.status(401).send({
              success: false,
              message: "Unauthorized",
       });
       return;
}
       try {
              const bookingId = Number(req.params.id);

              if (!Number.isInteger(bookingId) || bookingId <= 0) {
                     res.status(400).send({
                            success: false,
                            message: "Invalid booking id",
                     });
                     return;
              }

              const result = await bookingService.cancelBooking(bookingId, req.user.id);

              res.status(200).send({
                     success: true,
                     message: "Booking cancelled successfully",
                     data: result,
              });

       } catch (error) {
              const message = error instanceof Error ? error.message : "something went wrong";

              let statusCode = 500;

              if (message === "Booking not found" || message === "Event not found") {
                     statusCode = 404;
              } else if (message === "You are not authorized to cancel this booking") {
                     statusCode = 403;
              } else if (message === "Booking is already cancelled") {
                     statusCode = 409;
              } else if (message === "Cannot cancel booking for a past event") {
                     statusCode = 400;
              }

              res.status(statusCode).send({
                     success: false,
                     message,
                     data: error,
              });
       }
};

export const bookingController = {
       createBooking,
       getBookings,
       cancelBooking
};
