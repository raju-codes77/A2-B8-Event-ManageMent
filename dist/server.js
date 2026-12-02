

      import { createRequire } from 'module';

      const require = createRequire(import.meta.url);

    

// src/app.ts
import express from "express";
import cors from "cors";

// src/modules/auth/auth.route.ts
import { Router } from "express";

// src/config/db.ts
import pg from "pg";

// src/config/env.ts
import dotenv from "dotenv";
import path from "path";
dotenv.config({ path: path.join(process.cwd(), ".env") });
var config = {
  port: process.env.PORT || 4e3,
  nodeEnv: process.env.NODE_ENV,
  connection_string: process.env.DATABASE_URL,
  jwt_secret: process.env.JWT_SECRET,
  jwt_expires_in: process.env.JWT_EXPIRES_IN || "1d"
};
var env_default = config;

// src/config/db.ts
var { Pool } = pg;
var pool = new Pool({
  connectionString: env_default.connection_string
});

// src/utils/jwtHelpers.ts
import jwt from "jsonwebtoken";
var getJwtSecret = () => {
  if (!env_default.jwt_secret) {
    throw new Error("JWT_SECRET is not configured");
  }
  return env_default.jwt_secret;
};
var generateToken = (payload) => {
  return jwt.sign(payload, getJwtSecret(), {
    expiresIn: env_default.jwt_expires_in
  });
};
var verifyToken = (token) => {
  return jwt.verify(token, getJwtSecret());
};
var jwtHelpers = { generateToken, verifyToken };

// src/utils/passwordHelper.ts
import bcrypt from "bcryptjs";
var hashPassword = async (plainPassword) => {
  return await bcrypt.hash(plainPassword, 10);
};
var compareHash = async (plainPassword, hashPassword2) => {
  return await bcrypt.compare(plainPassword, hashPassword2);
};
var passwordHelpers = {
  hashPassword,
  compareHash
};

// src/modules/auth/auth.service.ts
var createHttpError = (statusCode, message, errors = []) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.errors = errors;
  return error;
};
var isNonEmptyString = (value) => typeof value === "string" && value.trim().length > 0;
var EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
var register = async (payload) => {
  if (!payload || typeof payload !== "object") {
    throw createHttpError(400, "Request body is required");
  }
  const { name, email, password } = payload;
  const role = payload.role === void 0 ? "attendee" : payload.role;
  const errors = [];
  if (!isNonEmptyString(name)) {
    errors.push({ field: "name", message: "Name is required" });
  }
  if (!isNonEmptyString(email) || !EMAIL_REGEX.test(email.trim())) {
    errors.push({ field: "email", message: "Valid email is required" });
  }
  if (!isNonEmptyString(password)) {
    errors.push({ field: "password", message: "Password is required" });
  }
  if (role !== "attendee" && role !== "organizer") {
    errors.push({
      field: "role",
      message: "Role must be attendee or organizer"
    });
  }
  if (errors.length > 0) {
    throw createHttpError(400, "Validation Error", errors);
  }
  const hashedPassword = await passwordHelpers.hashPassword(password);
  const result = await pool.query(
    `INSERT INTO users(name,email,password,role) VALUES($1,$2,$3,$4) RETURNING id,name,email,role,created_at,updated_at`,
    [name.trim(), email.trim(), hashedPassword, role]
  );
  return result.rows[0];
};
var login = async (email, password) => {
  const errors = [];
  if (!isNonEmptyString(email) || !EMAIL_REGEX.test(email.trim())) {
    errors.push({ field: "email", message: "Valid email is required" });
  }
  if (!isNonEmptyString(password)) {
    errors.push({ field: "password", message: "Password is required" });
  }
  if (errors.length > 0) {
    throw createHttpError(400, "Validation Error", errors);
  }
  const isUserExists = await pool.query(
    "SELECT id,name,email,password,role FROM users WHERE email=$1",
    [email.trim()]
  );
  const user = isUserExists.rows[0];
  if (!user) {
    throw createHttpError(401, "Invalid Email or Wrong password");
  }
  const isPasswordMatched = await passwordHelpers.compareHash(
    password,
    user.password
  );
  if (!isPasswordMatched) {
    throw createHttpError(401, "Invalid Email or Wrong password");
  }
  const token = jwtHelpers.generateToken({
    id: user.id,
    role: user.role
  });
  const { password: _, ...userWithoutPassword } = user;
  return { user: userWithoutPassword, token };
};
var authService = {
  register,
  login
};

// src/modules/auth/auth.controller.ts
var register2 = async (req, res, next) => {
  try {
    const result = await authService.register(req.body);
    res.status(201).send({
      success: true,
      message: "User registered successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};
var login2 = async (req, res, next) => {
  try {
    const { email, password } = req.body ?? {};
    const { user, token } = await authService.login(email, password);
    res.status(200).send({
      success: true,
      message: "Login successful",
      data: { token, user }
    });
  } catch (error) {
    next(error);
  }
};
var authController = { register: register2, login: login2 };

// src/modules/auth/auth.route.ts
var authRouter = Router();
authRouter.post("/signup", authController.register);
authRouter.post("/login", authController.login);
var auth_route_default = authRouter;

// src/modules/events/event.routes.ts
import { Router as Router2 } from "express";

// src/modules/events/event.service.ts
var createHttpError2 = (statusCode, message, errors = []) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.errors = errors;
  return error;
};
var isNonEmptyString2 = (value) => typeof value === "string" && value.trim().length > 0;
var createEvent = async (payload, organizerId) => {
  if (!payload || typeof payload !== "object") {
    throw createHttpError2(400, "Request body is required");
  }
  const { title, description, category, date, location, total_seats, price } = payload;
  const errors = [];
  if (!isNonEmptyString2(title)) {
    errors.push({ field: "title", message: "Title is required" });
  }
  if (!isNonEmptyString2(description)) {
    errors.push({ field: "description", message: "Description is required" });
  }
  if (!isNonEmptyString2(category)) {
    errors.push({ field: "category", message: "Category is required" });
  }
  if (!isNonEmptyString2(date) || Number.isNaN(Date.parse(date))) {
    errors.push({ field: "date", message: "Valid date is required" });
  }
  if (!isNonEmptyString2(location)) {
    errors.push({ field: "location", message: "Location is required" });
  }
  if (!Number.isInteger(total_seats) || total_seats <= 0) {
    errors.push({
      field: "total_seats",
      message: "total_seats must be a positive integer"
    });
  }
  if (typeof price !== "number" || !Number.isFinite(price) || price < 0) {
    errors.push({
      field: "price",
      message: "price must be a non-negative number"
    });
  }
  if (errors.length > 0) {
    throw createHttpError2(400, "Validation Error", errors);
  }
  const result = await pool.query(
    `INSERT INTO events (
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
      organizer_id
    )
    VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
    RETURNING *`,
    [
      title.trim(),
      description.trim(),
      category.trim(),
      date,
      location.trim(),
      total_seats,
      price,
      organizerId
    ]
  );
  return result.rows[0];
};
var getEvents = async (search) => {
  let sql = "SELECT * FROM events ORDER BY created_at DESC";
  let params = [];
  if (search && search.trim()) {
    sql = `SELECT * FROM events WHERE title ILIKE $1 OR description ILIKE $1 ORDER BY created_at DESC`;
    params = [`%${search.trim()}%`];
  }
  const result = await pool.query(sql, params);
  return result.rows;
};
var updateEvent = async (id, payload, userId) => {
  if (!payload || typeof payload !== "object") {
    throw createHttpError2(400, "Request body is required");
  }
  const { title, description, category, date, location, total_seats, price } = payload;
  const hasUpdates = title !== void 0 || description !== void 0 || category !== void 0 || date !== void 0 || location !== void 0 || total_seats !== void 0 || price !== void 0;
  if (!hasUpdates) {
    throw createHttpError2(400, "At least one field is required to update");
  }
  const errors = [];
  if (title !== void 0 && !isNonEmptyString2(title)) {
    errors.push({ field: "title", message: "Title must be a non-empty string" });
  }
  if (description !== void 0 && !isNonEmptyString2(description)) {
    errors.push({
      field: "description",
      message: "Description must be a non-empty string"
    });
  }
  if (category !== void 0 && !isNonEmptyString2(category)) {
    errors.push({
      field: "category",
      message: "Category must be a non-empty string"
    });
  }
  if (date !== void 0 && (!isNonEmptyString2(date) || Number.isNaN(Date.parse(date)))) {
    errors.push({ field: "date", message: "Valid date is required" });
  }
  if (location !== void 0 && !isNonEmptyString2(location)) {
    errors.push({
      field: "location",
      message: "Location must be a non-empty string"
    });
  }
  if (total_seats !== void 0 && (!Number.isInteger(total_seats) || total_seats <= 0)) {
    errors.push({
      field: "total_seats",
      message: "total_seats must be a positive integer"
    });
  }
  if (price !== void 0 && (typeof price !== "number" || !Number.isFinite(price) || price < 0)) {
    errors.push({
      field: "price",
      message: "price must be a non-negative number"
    });
  }
  if (errors.length > 0) {
    throw createHttpError2(400, "Validation Error", errors);
  }
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const eventResult = await client.query(
      `SELECT * FROM events WHERE id=$1 FOR UPDATE`,
      [id]
    );
    if (eventResult.rows.length === 0) {
      throw createHttpError2(404, "Event not found");
    }
    const existingEvent = eventResult.rows[0];
    if (Number(existingEvent.organizer_id) !== userId) {
      throw createHttpError2(403, "You are not authorized to update this event");
    }
    let updatedAvailableSeats = existingEvent.available_seats;
    if (total_seats !== void 0) {
      const soldResult = await client.query(
        `SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold FROM bookings WHERE event_id=$1 AND status='confirmed'`,
        [id]
      );
      const soldTickets = Number(soldResult.rows[0].sold);
      if (total_seats < soldTickets) {
        throw createHttpError2(
          400,
          "total_seats cannot be less than tickets already sold"
        );
      }
      updatedAvailableSeats = total_seats - soldTickets;
    }
    const result = await client.query(
      `UPDATE events
       SET title=COALESCE($1, title),
           description=COALESCE($2, description),
           category=COALESCE($3, category),
           date=COALESCE($4, date),
           location=COALESCE($5, location),
           total_seats=COALESCE($6, total_seats),
           available_seats=$7,
           price=COALESCE($8, price),
           updated_at=CURRENT_TIMESTAMP
       WHERE id=$9
       RETURNING *`,
      [
        title !== void 0 ? title.trim() : null,
        description !== void 0 ? description.trim() : null,
        category !== void 0 ? category.trim() : null,
        date ?? null,
        location !== void 0 ? location.trim() : null,
        total_seats ?? null,
        updatedAvailableSeats,
        price ?? null,
        id
      ]
    );
    await client.query("COMMIT");
    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
var deleteEvent = async (id, userId) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const eventResult = await client.query(
      `SELECT * FROM events WHERE id=$1 FOR UPDATE`,
      [id]
    );
    if (eventResult.rows.length === 0) {
      throw createHttpError2(404, "Event not found");
    }
    const existingEvent = eventResult.rows[0];
    if (Number(existingEvent.organizer_id) !== userId) {
      throw createHttpError2(403, "You are not authorized to delete this event");
    }
    const confirmedBookings = await client.query(
      `SELECT 1 FROM bookings WHERE event_id=$1 AND status='confirmed' LIMIT 1`,
      [id]
    );
    if (confirmedBookings.rows.length > 0) {
      throw createHttpError2(
        400,
        "Cannot delete an event with confirmed bookings"
      );
    }
    await client.query(
      `DELETE FROM bookings WHERE event_id=$1 AND status='cancelled'`,
      [id]
    );
    await client.query(`DELETE FROM events WHERE id=$1`, [id]);
    await client.query("COMMIT");
    return null;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
var getEventById = async (id) => {
  const result = await pool.query(
    `SELECT e.id,
            e.title,
            e.description,
            e.category,
            e.date,
            e.location,
            e.total_seats,
            e.available_seats,
            e.price,
            json_build_object('id', u.id, 'name', u.name, 'email', u.email) AS organizer,
            e.created_at,
            e.updated_at
     FROM events e
     JOIN users u ON e.organizer_id = u.id
     WHERE e.id=$1`,
    [id]
  );
  if (result.rows.length === 0) {
    throw createHttpError2(404, "Event not found");
  }
  return result.rows[0];
};
var eventService = {
  createEvent,
  getEvents,
  updateEvent,
  deleteEvent,
  getEventById
};

// src/modules/events/event.controller.ts
var createHttpError3 = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};
var createEvent2 = async (req, res, next) => {
  try {
    if (!req.user) {
      throw createHttpError3(401, "Unauthorized");
    }
    const result = await eventService.createEvent(req.body, req.user.id);
    res.status(201).send({
      success: true,
      message: "Event created successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};
var getEvents2 = async (req, res, next) => {
  try {
    const search = typeof req.query.search === "string" ? req.query.search : void 0;
    const result = await eventService.getEvents(search);
    res.status(200).send({
      success: true,
      message: "Events retrieved successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};
var updateEvent2 = async (req, res, next) => {
  try {
    if (!req.user) {
      throw createHttpError3(401, "Unauthorized");
    }
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw createHttpError3(400, "Invalid event id");
    }
    const result = await eventService.updateEvent(id, req.body, req.user.id);
    res.status(200).send({
      success: true,
      message: "Event updated successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};
var deleteEvent2 = async (req, res, next) => {
  try {
    if (!req.user) {
      throw createHttpError3(401, "Unauthorized");
    }
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw createHttpError3(400, "Invalid event id");
    }
    await eventService.deleteEvent(id, req.user.id);
    res.status(200).send({
      success: true,
      message: "Event deleted successfully",
      data: null
    });
  } catch (error) {
    next(error);
  }
};
var getEventById2 = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw createHttpError3(400, "Invalid event id");
    }
    const result = await eventService.getEventById(id);
    res.status(200).send({
      success: true,
      message: "Event retrieved successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};
var eventController = {
  createEvent: createEvent2,
  getEvents: getEvents2,
  updateEvent: updateEvent2,
  deleteEvent: deleteEvent2,
  getEventById: getEventById2
};

// src/middlewares/auth.middleware.ts
var verifyToken2 = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    res.status(401).json({
      success: false,
      message: "Authorization header missing",
      errors: []
    });
    return;
  }
  try {
    const token = authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : authHeader;
    if (!token) {
      res.status(401).json({
        success: false,
        message: "Invalid token",
        errors: []
      });
      return;
    }
    const decoded = jwtHelpers.verifyToken(token);
    if (typeof decoded === "string") {
      res.status(401).json({
        success: false,
        message: "Invalid token",
        errors: []
      });
      return;
    }
    const user = decoded;
    if (typeof user.id !== "number" || typeof user.role !== "string") {
      res.status(401).json({
        success: false,
        message: "Invalid token",
        errors: []
      });
      return;
    }
    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: "Invalid token",
      errors: []
    });
  }
};
var authorizedRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: "You are not authorized",
        errors: []
      });
      return;
    }
    next();
  };
};
var authMiddleware = {
  verifyToken: verifyToken2,
  authorizedRoles
};

// src/modules/events/event.routes.ts
var eventRouter = Router2();
eventRouter.post(
  "/",
  authMiddleware.verifyToken,
  authMiddleware.authorizedRoles("organizer"),
  eventController.createEvent
);
eventRouter.get("/", eventController.getEvents);
eventRouter.patch(
  "/:id",
  authMiddleware.verifyToken,
  authMiddleware.authorizedRoles("organizer"),
  eventController.updateEvent
);
eventRouter.delete(
  "/:id",
  authMiddleware.verifyToken,
  authMiddleware.authorizedRoles("organizer"),
  eventController.deleteEvent
);
eventRouter.get("/:id", eventController.getEventById);
var event_routes_default = eventRouter;

// src/middlewares/globalErrorHandler.ts
var globalErrorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || "Internal Server Error";
  const errors = Array.isArray(err.errors) ? err.errors : [];
  if (err.code === "23505") {
    statusCode = 409;
    message = "Email already exists";
  } else if (statusCode === 500 && err.code) {
    message = "Internal Server Error";
  }
  res.status(statusCode).json({
    success: false,
    message,
    errors
  });
};
var globalErrorHandler_default = globalErrorHandler;

// src/modules/booking/booking.route.ts
import { Router as Router3 } from "express";

// src/modules/booking/booking.service.ts
var createHttpError4 = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};
var createBooking = async (booking, userId) => {
  if (!booking || typeof booking !== "object") {
    throw createHttpError4(400, "Invalid event_id or tickets_booked");
  }
  const { event_id, tickets_booked } = booking;
  if (!Number.isInteger(event_id) || event_id <= 0 || !Number.isInteger(tickets_booked) || tickets_booked <= 0) {
    throw createHttpError4(400, "Invalid event_id or tickets_booked");
  }
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const eventResult = await client.query(
      `SELECT * FROM events WHERE id=$1 FOR UPDATE`,
      [event_id]
    );
    if (eventResult.rows.length === 0) {
      throw createHttpError4(404, "Event not found");
    }
    const event = eventResult.rows[0];
    if (Number(event.organizer_id) === userId) {
      throw createHttpError4(
        403,
        "Organizer cannot book tickets for their own event"
      );
    }
    const eventDate = new Date(event.date);
    const currentDate = /* @__PURE__ */ new Date();
    if (eventDate <= currentDate) {
      throw createHttpError4(400, "Cannot book tickets for past events");
    }
    if (event.available_seats < tickets_booked) {
      throw createHttpError4(400, "Not enough available seats");
    }
    const total_price = Number(
      (tickets_booked * Number(event.price)).toFixed(2)
    );
    const updatedSeats = event.available_seats - tickets_booked;
    await client.query(
      `UPDATE events SET available_seats=$1, updated_at=CURRENT_TIMESTAMP WHERE id=$2`,
      [updatedSeats, event_id]
    );
    const result = await client.query(
      `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price,status) VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [event_id, userId, tickets_booked, total_price, "confirmed"]
    );
    await client.query("COMMIT");
    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
var getBookings = async (userId) => {
  const result = await pool.query(
    `SELECT b.id, json_build_object('id',e.id,'title',e.title,'date',e.date,'location',e.location)AS event,b.tickets_booked,b.total_price,b.status,b.created_at FROM bookings b JOIN events e ON b.event_id = e.id WHERE b.attendee_id = $1 ORDER BY b.created_at DESC`,
    [userId]
  );
  return result.rows;
};
var cancelBooking = async (bookingId, userId) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const bookingResult = await client.query(
      `SELECT * FROM bookings WHERE id=$1  FOR UPDATE`,
      [bookingId]
    );
    if (bookingResult.rows.length === 0) {
      throw createHttpError4(404, "Booking not found");
    }
    const booking = bookingResult.rows[0];
    if (Number(booking.attendee_id) !== userId) {
      throw createHttpError4(
        403,
        "You are not authorized to cancel this booking"
      );
    }
    if (booking.status === "cancelled") {
      throw createHttpError4(409, "Booking is already cancelled");
    }
    const eventResult = await client.query(
      `SELECT * FROM events WHERE id=$1 FOR UPDATE`,
      [booking.event_id]
    );
    if (eventResult.rows.length === 0) {
      throw createHttpError4(404, "Event not found");
    }
    const event = eventResult.rows[0];
    const eventDate = new Date(event.date);
    const currentDate = /* @__PURE__ */ new Date();
    if (eventDate <= currentDate) {
      throw createHttpError4(400, "Cannot cancel booking for a past event");
    }
    const result = await client.query(
      `UPDATE bookings SET status=$1, updated_at=CURRENT_TIMESTAMP WHERE id=$2 RETURNING *`,
      ["cancelled", bookingId]
    );
    const updatedSeats = event.available_seats + booking.tickets_booked;
    await client.query(
      `UPDATE events SET available_seats=$1, updated_at=CURRENT_TIMESTAMP WHERE id=$2`,
      [updatedSeats, event.id]
    );
    await client.query("COMMIT");
    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
var bookingService = {
  createBooking,
  getBookings,
  cancelBooking
};

// src/modules/booking/booking.controller.ts
var createHttpError5 = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};
var createBooking2 = async (req, res, next) => {
  try {
    if (!req.user) {
      throw createHttpError5(401, "Unauthorized");
    }
    const result = await bookingService.createBooking(req.body, req.user.id);
    res.status(201).send({
      success: true,
      message: "Tickets booked successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};
var getBookings2 = async (req, res, next) => {
  try {
    if (!req.user) {
      throw createHttpError5(401, "Unauthorized");
    }
    const result = await bookingService.getBookings(req.user.id);
    res.status(200).send({
      success: true,
      message: "Bookings retrieved successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};
var cancelBooking2 = async (req, res, next) => {
  try {
    if (!req.user) {
      throw createHttpError5(401, "Unauthorized");
    }
    const bookingId = Number(req.params.id);
    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      throw createHttpError5(400, "Invalid booking id");
    }
    const result = await bookingService.cancelBooking(bookingId, req.user.id);
    res.status(200).send({
      success: true,
      message: "Booking cancelled successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};
var bookingController = {
  createBooking: createBooking2,
  getBookings: getBookings2,
  cancelBooking: cancelBooking2
};

// src/modules/booking/booking.route.ts
var bookingRouter = Router3();
bookingRouter.post(
  "/",
  authMiddleware.verifyToken,
  authMiddleware.authorizedRoles("organizer", "attendee"),
  bookingController.createBooking
);
bookingRouter.get(
  "/",
  authMiddleware.verifyToken,
  authMiddleware.authorizedRoles("organizer", "attendee"),
  bookingController.getBookings
);
bookingRouter.patch(
  "/:id/cancel",
  authMiddleware.verifyToken,
  authMiddleware.authorizedRoles("organizer", "attendee"),
  bookingController.cancelBooking
);
var booking_route_default = bookingRouter;

// src/app.ts
var app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.get("/", (req, res) => {
  res.send("hello");
});
app.use("/api/v1/auth", auth_route_default);
app.use("/api/v1/events", event_routes_default);
app.use("/api/v1/bookings", booking_route_default);
app.use((req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
});
app.use(globalErrorHandler_default);
var app_default = app;

// src/config/initDb.ts
var createTableQuery = `
CREATE TABLE IF NOT EXISTS users(
id SERIAL PRIMARY KEY,
name VARCHAR(100) NOT NULL,
email VARCHAR(150) UNIQUE NOT NULL,
password VARCHAR(255) NOT NULL,
role VARCHAR(25) NOT NULL DEFAULT 'attendee' CHECK (role IN ('attendee','organizer')),
created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP);

CREATE TABLE IF NOT EXISTS events (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(100) NOT NULL,
    date TIMESTAMP WITH TIME ZONE NOT NULL,
    location VARCHAR(255) NOT NULL,
    total_seats INTEGER NOT NULL CHECK (total_seats > 0),
    available_seats INTEGER NOT NULL CHECK (available_seats >= 0 AND available_seats <= total_seats),
    price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
    organizer_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS bookings (
    id SERIAL PRIMARY KEY,
    event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    attendee_id INTEGER NOT NULL REFERENCES users(id) ,
    tickets_booked INTEGER NOT NULL CHECK (tickets_booked > 0),
    total_price NUMERIC(10, 2) NOT NULL CHECK (total_price >= 0),
    status VARCHAR(20) NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
`;
var initDatabase = async () => {
  await pool.query(createTableQuery);
  console.log("Database table Created");
};

// src/server.ts
var PORT = env_default.port;
var startServer = async () => {
  try {
    if (!env_default.connection_string || !env_default.jwt_secret) {
      throw new Error("Missing required DATABASE_URL or JWT_SECRET environment variable");
    }
    const time = await pool.query("SELECT NOW()");
    console.log("Database connected successfully on:", time.rows[0].now);
    await initDatabase();
    app_default.listen(PORT, () => {
      console.log(`Example app listening on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to connect server", error);
    process.exit(1);
  }
};
startServer();
//# sourceMappingURL=server.js.map