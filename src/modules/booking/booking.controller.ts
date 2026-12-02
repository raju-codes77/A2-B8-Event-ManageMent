
import { RequestHandler } from "express";
import { bookingService } from "./booking.service";

const createHttpError = (statusCode: number, message: string) => {
       const error = new Error(message) as Error & { statusCode: number };
       error.statusCode = statusCode;
       return error;
};

//create booking
const createBooking: RequestHandler = async (req, res, next) => {
       try {
              if (!req.user) {
                     throw createHttpError(401, "Unauthorized");
              }

              const result = await bookingService.createBooking(req.body, req.user.id);

              res.status(201).send({
                     success: true,
                     message: "Tickets booked successfully",
                     data: result,
              });
       } catch (error) {
              next(error);
       }
};

//get booking
const getBookings: RequestHandler = async (req, res, next) => {
       try {
              if (!req.user) {
                     throw createHttpError(401, "Unauthorized");
              }

              const result = await bookingService.getBookings(req.user.id);

              res.status(200).send({
                     success: true,
                     message: "Bookings retrieved successfully",
                     data: result,
              });
       } catch (error) {
              next(error);
       }
};

//cancel booking
const cancelBooking: RequestHandler = async (req, res, next) => {
       try {
              if (!req.user) {
                     throw createHttpError(401, "Unauthorized");
              }

              const bookingId = Number(req.params.id);

              if (!Number.isInteger(bookingId) || bookingId <= 0) {
                     throw createHttpError(400, "Invalid booking id");
              }

              const result = await bookingService.cancelBooking(bookingId, req.user.id);

              res.status(200).send({
                     success: true,
                     message: "Booking cancelled successfully",
                     data: result,
              });
       } catch (error) {
              next(error);
       }
};

export const bookingController = {
       createBooking,
       getBookings,
       cancelBooking
};
