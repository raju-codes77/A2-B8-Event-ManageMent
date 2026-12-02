import app from "./app";
import { pool } from "./config/db";
import config from "./config/env";
import { initDatabase } from "./config/initDb";

const PORT = config.port;

const startServer=async ()=>{
       try {
              if (!config.connection_string || !config.jwt_secret) {
                     throw new Error("Missing required DATABASE_URL or JWT_SECRET environment variable");
              }
              const time=await pool.query("SELECT NOW()");
              console.log("Database connected successfully on:",time.rows[0].now);
             await initDatabase();
               app.listen(PORT,()=>{
       console.log(`Example app listening on port ${PORT}`)
}) 
       } catch (error) {
              console.error("Failed to connect server",error);
              process.exit(1);
       }

     
}

startServer()