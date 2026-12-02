import { pool } from "../../config/db";
const createHttpError = (statusCode, message) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};
const createBooking = async (booking, userId) => {
    if (!booking || typeof booking !== "object") {
        throw createHttpError(400, "Invalid event_id or tickets_booked");
    }
    const { event_id, tickets_booked } = booking;
    if (!Number.isInteger(event_id) ||
        event_id <= 0 ||
        !Number.isInteger(tickets_booked) ||
        tickets_booked <= 0) {
        throw createHttpError(400, "Invalid event_id or tickets_booked");
    }
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        //event find
        const eventResult = await client.query(`SELECT * FROM events WHERE id=$1 FOR UPDATE`, [event_id]);
        if (eventResult.rows.length === 0) {
            throw createHttpError(404, "Event not found");
        }
        const event = eventResult.rows[0];
        //check organizer
        if (Number(event.organizer_id) === userId) {
            throw createHttpError(403, "Organizer cannot book tickets for their own event");
        }
        //check event date
        const eventDate = new Date(event.date);
        const currentDate = new Date();
        if (eventDate <= currentDate) {
            throw createHttpError(400, "Cannot book tickets for past events");
        }
        //check available seats
        if (event.available_seats < tickets_booked) {
            throw createHttpError(400, "Not enough available seats");
        }
        //total price
        const total_price = Number((tickets_booked * Number(event.price)).toFixed(2));
        //update available seats
        const updatedSeats = event.available_seats - tickets_booked;
        await client.query(`UPDATE events SET available_seats=$1, updated_at=CURRENT_TIMESTAMP WHERE id=$2`, [updatedSeats, event_id]);
        //create booking
        const result = await client.query(`INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price,status) VALUES ($1, $2, $3, $4, $5) RETURNING *`, [event_id, userId, tickets_booked, total_price, "confirmed"]);
        await client.query("COMMIT");
        return result.rows[0];
    }
    catch (error) {
        await client.query("ROLLBACK");
        throw error;
    }
    finally {
        client.release();
    }
};
//GET BOOKINGS
const getBookings = async (userId) => {
    const result = await pool.query(`SELECT b.id, json_build_object('id',e.id,'title',e.title,'date',e.date,'location',e.location)AS event,b.tickets_booked,b.total_price,b.status,b.created_at FROM bookings b JOIN events e ON b.event_id = e.id WHERE b.attendee_id = $1 ORDER BY b.created_at DESC`, [userId]);
    return result.rows;
};
//cancel booking
const cancelBooking = async (bookingId, userId) => {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        //get booking
        const bookingResult = await client.query(`SELECT * FROM bookings WHERE id=$1  FOR UPDATE`, [bookingId]);
        if (bookingResult.rows.length === 0) {
            throw createHttpError(404, "Booking not found");
        }
        const booking = bookingResult.rows[0];
        if (Number(booking.attendee_id) !== userId) {
            throw createHttpError(403, "You are not authorized to cancel this booking");
        }
        //status check
        if (booking.status === "cancelled") {
            throw createHttpError(409, "Booking is already cancelled");
        }
        //find event
        const eventResult = await client.query(`SELECT * FROM events WHERE id=$1 FOR UPDATE`, [booking.event_id]);
        if (eventResult.rows.length === 0) {
            throw createHttpError(404, "Event not found");
        }
        const event = eventResult.rows[0];
        //check event date
        const eventDate = new Date(event.date);
        const currentDate = new Date();
        if (eventDate <= currentDate) {
            throw createHttpError(400, "Cannot cancel booking for a past event");
        }
        //update booking status
        const result = await client.query(`UPDATE bookings SET status=$1, updated_at=CURRENT_TIMESTAMP WHERE id=$2 RETURNING *`, ["cancelled", bookingId]);
        //update available seats
        const updatedSeats = event.available_seats + booking.tickets_booked;
        await client.query(`UPDATE events SET available_seats=$1, updated_at=CURRENT_TIMESTAMP WHERE id=$2`, [updatedSeats, event.id]);
        await client.query("COMMIT");
        return result.rows[0];
    }
    catch (error) {
        await client.query("ROLLBACK");
        throw error;
    }
    finally {
        client.release();
    }
};
export const bookingService = {
    createBooking,
    getBookings,
    cancelBooking,
};
//# sourceMappingURL=booking.service.js.map