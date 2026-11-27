import { Pool } from "pg";
import config from "./env";

export const pool = new Pool({
  connectionString: config.database_url,
});

export const initDB = async () => {
  await pool.query(`
        CREATE TABLE IF NOT EXISTS users(
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(25) NOT NULL DEFAULT 'attendee' CHECK (role IN ('attendee','organizer')),

        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS events(
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        category VARCHAR(50) NOT NULL,
        date TIMESTAMP DEFAULT NOW() NOT NULL,
        location VARCHAR(255) NOT NULL,
        total_seats INT NOT NULL CHECK (total_seats > 0),
        available_seats INT NOT NULL CHECK (available_seats >= 0 AND available_seats <= total_seats ),
        price DECIMAL(50,2) NOT NULL CHECK (price >= 0),
        organizer_id INT REFERENCES users(id) NOT NULL,
        
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
        );



        CREATE TABLE IF NOT EXISTS bookings(
        id SERIAL PRIMARY KEY,
        event_id INT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
        attendee_id INT REFERENCES users(id) NOT NULL,
        tickets_booked INT CHECK (tickets_booked  > 0) NOT NULL,
        total_price DECIMAL(50,2) NOT NULL,
        status VARCHAR(25) DEFAULT 'confirmed' CHECK (status IN ('confirmed','cancelled')) NOT NULL,

        
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
        );
        `);
  console.log("Database Connected Successfully..");
};
