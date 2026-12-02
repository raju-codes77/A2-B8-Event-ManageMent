import { pool } from "../../config/db";
import { IEvent } from "./event.interface";

//CREATE EVENT
const createEvent = async (payload: IEvent) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;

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
    [title, description, category, date, location, total_seats, price, 1],
  );

  return result.rows[0];
};

//GET EVENTS

const getEvents = async (search: string) => {
  let sql = "SELECT * FROM events";
  let params: any[] = [];
  if (search) {
    sql = `SELECT * FROM events WHERE title ILIKE $1 OR description ILIKE $1 `;
    params = [`%${search}%`];
  }
  const result = await pool.query(sql, params);
  return result.rows;
};

//UPDATE EVENT

const updateEvent = async (id: number, payload: Partial<IEvent>) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;
  const result = await pool.query(
    `UPDATE events SET title=COALESCE($1, title), description=COALESCE($2, description), category=COALESCE($3, category), date=COALESCE($4, date), location=COALESCE($5, location), total_seats=COALESCE($6, total_seats), available_seats=COALESCE($6, available_seats), price=COALESCE($7, price) WHERE id=$8 RETURNING *`,
    [
      title ?? null,
      description ?? null,
      category ?? null,
      date ?? null,
      location ?? null,
      total_seats ?? null,
      price ?? null,
      id,
    ],
  );
  return result.rows[0];
};

//delete event
const deleteEvent = async (id: number) => {
  const result = await pool.query(`DELETE FROM events WHERE id=$1 RETURNING *`, [
    id,
  ]);
  return result.rows[0];
}

// Get Single Event by ID
const getEventById = async (id: number) => {
  const result = await pool.query(`SELECT * FROM events WHERE id=$1`, [id]);
  return result.rows[0];
};

export const eventService = {
  createEvent,
  getEvents,
  updateEvent,
  deleteEvent,
  getEventById
};
