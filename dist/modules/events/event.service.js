import { pool } from "../../config/db";
const createHttpError = (statusCode, message, errors = []) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    error.errors = errors;
    return error;
};
const isNonEmptyString = (value) => typeof value === "string" && value.trim().length > 0;
//CREATE EVENT
const createEvent = async (payload, organizerId) => {
    if (!payload || typeof payload !== "object") {
        throw createHttpError(400, "Request body is required");
    }
    const { title, description, category, date, location, total_seats, price } = payload;
    const errors = [];
    if (!isNonEmptyString(title)) {
        errors.push({ field: "title", message: "Title is required" });
    }
    if (!isNonEmptyString(description)) {
        errors.push({ field: "description", message: "Description is required" });
    }
    if (!isNonEmptyString(category)) {
        errors.push({ field: "category", message: "Category is required" });
    }
    if (!isNonEmptyString(date) || Number.isNaN(Date.parse(date))) {
        errors.push({ field: "date", message: "Valid date is required" });
    }
    if (!isNonEmptyString(location)) {
        errors.push({ field: "location", message: "Location is required" });
    }
    if (!Number.isInteger(total_seats) || total_seats <= 0) {
        errors.push({
            field: "total_seats",
            message: "total_seats must be a positive integer",
        });
    }
    if (typeof price !== "number" || !Number.isFinite(price) || price < 0) {
        errors.push({
            field: "price",
            message: "price must be a non-negative number",
        });
    }
    if (errors.length > 0) {
        throw createHttpError(400, "Validation Error", errors);
    }
    const result = await pool.query(`INSERT INTO events (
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
    RETURNING *`, [
        title.trim(),
        description.trim(),
        category.trim(),
        date,
        location.trim(),
        total_seats,
        price,
        organizerId,
    ]);
    return result.rows[0];
};
//GET EVENTS
const getEvents = async (search) => {
    let sql = "SELECT * FROM events ORDER BY created_at DESC";
    let params = [];
    if (search && search.trim()) {
        sql = `SELECT * FROM events WHERE title ILIKE $1 OR description ILIKE $1 ORDER BY created_at DESC`;
        params = [`%${search.trim()}%`];
    }
    const result = await pool.query(sql, params);
    return result.rows;
};
//UPDATE EVENT
const updateEvent = async (id, payload, userId) => {
    if (!payload || typeof payload !== "object") {
        throw createHttpError(400, "Request body is required");
    }
    const { title, description, category, date, location, total_seats, price } = payload;
    const hasUpdates = title !== undefined ||
        description !== undefined ||
        category !== undefined ||
        date !== undefined ||
        location !== undefined ||
        total_seats !== undefined ||
        price !== undefined;
    if (!hasUpdates) {
        throw createHttpError(400, "At least one field is required to update");
    }
    const errors = [];
    if (title !== undefined && !isNonEmptyString(title)) {
        errors.push({ field: "title", message: "Title must be a non-empty string" });
    }
    if (description !== undefined && !isNonEmptyString(description)) {
        errors.push({
            field: "description",
            message: "Description must be a non-empty string",
        });
    }
    if (category !== undefined && !isNonEmptyString(category)) {
        errors.push({
            field: "category",
            message: "Category must be a non-empty string",
        });
    }
    if (date !== undefined &&
        (!isNonEmptyString(date) || Number.isNaN(Date.parse(date)))) {
        errors.push({ field: "date", message: "Valid date is required" });
    }
    if (location !== undefined && !isNonEmptyString(location)) {
        errors.push({
            field: "location",
            message: "Location must be a non-empty string",
        });
    }
    if (total_seats !== undefined &&
        (!Number.isInteger(total_seats) || total_seats <= 0)) {
        errors.push({
            field: "total_seats",
            message: "total_seats must be a positive integer",
        });
    }
    if (price !== undefined &&
        (typeof price !== "number" || !Number.isFinite(price) || price < 0)) {
        errors.push({
            field: "price",
            message: "price must be a non-negative number",
        });
    }
    if (errors.length > 0) {
        throw createHttpError(400, "Validation Error", errors);
    }
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        const eventResult = await client.query(`SELECT * FROM events WHERE id=$1 FOR UPDATE`, [id]);
        if (eventResult.rows.length === 0) {
            throw createHttpError(404, "Event not found");
        }
        const existingEvent = eventResult.rows[0];
        if (Number(existingEvent.organizer_id) !== userId) {
            throw createHttpError(403, "You are not authorized to update this event");
        }
        let updatedAvailableSeats = existingEvent.available_seats;
        if (total_seats !== undefined) {
            const soldResult = await client.query(`SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold FROM bookings WHERE event_id=$1 AND status='confirmed'`, [id]);
            const soldTickets = Number(soldResult.rows[0].sold);
            if (total_seats < soldTickets) {
                throw createHttpError(400, "total_seats cannot be less than tickets already sold");
            }
            updatedAvailableSeats = total_seats - soldTickets;
        }
        const result = await client.query(`UPDATE events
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
       RETURNING *`, [
            title !== undefined ? title.trim() : null,
            description !== undefined ? description.trim() : null,
            category !== undefined ? category.trim() : null,
            date ?? null,
            location !== undefined ? location.trim() : null,
            total_seats ?? null,
            updatedAvailableSeats,
            price ?? null,
            id,
        ]);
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
//delete event
const deleteEvent = async (id, userId) => {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        const eventResult = await client.query(`SELECT * FROM events WHERE id=$1 FOR UPDATE`, [id]);
        if (eventResult.rows.length === 0) {
            throw createHttpError(404, "Event not found");
        }
        const existingEvent = eventResult.rows[0];
        if (Number(existingEvent.organizer_id) !== userId) {
            throw createHttpError(403, "You are not authorized to delete this event");
        }
        const confirmedBookings = await client.query(`SELECT 1 FROM bookings WHERE event_id=$1 AND status='confirmed' LIMIT 1`, [id]);
        if (confirmedBookings.rows.length > 0) {
            throw createHttpError(400, "Cannot delete an event with confirmed bookings");
        }
        await client.query(`DELETE FROM bookings WHERE event_id=$1 AND status='cancelled'`, [id]);
        await client.query(`DELETE FROM events WHERE id=$1`, [id]);
        await client.query("COMMIT");
        return null;
    }
    catch (error) {
        await client.query("ROLLBACK");
        throw error;
    }
    finally {
        client.release();
    }
};
// Get Single Event by ID
const getEventById = async (id) => {
    const result = await pool.query(`SELECT e.id,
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
     WHERE e.id=$1`, [id]);
    if (result.rows.length === 0) {
        throw createHttpError(404, "Event not found");
    }
    return result.rows[0];
};
export const eventService = {
    createEvent,
    getEvents,
    updateEvent,
    deleteEvent,
    getEventById
};
//# sourceMappingURL=event.service.js.map