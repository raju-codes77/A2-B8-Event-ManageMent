import express from "express";
import cors from "cors";
import authRouter from "./modules/auth/auth.route";
import eventRouter from "./modules/events/event.routes";
import globalErrorHandler from "./middlewares/globalErrorHandler";
import bookingRouter from "./modules/booking/booking.route";
const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.get("/", (req, res) => {
    res.send("hello");
});
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/events", eventRouter);
app.use("/api/v1/bookings", bookingRouter);
app.use((req, res, next) => {
    const error = new Error(`Not Found - ${req.originalUrl}`);
    error.statusCode = 404;
    next(error);
});
app.use(globalErrorHandler);
export default app;
//# sourceMappingURL=app.js.map