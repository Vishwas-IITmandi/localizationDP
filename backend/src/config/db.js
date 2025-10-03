import {neon} from "@neondatabase/serverless"
import "dotenv/config";
export const sql = neon(process.env.DATABASE_URL);

export async function initDB() {
    try{
        await sql `
            CREATE TABLE IF NOT EXISTS locations (
                id SERIAL PRIMARY KEY,
                latitude DECIMAL(10, 8),
                longitude DECIMAL(11, 8)
            );
        `
        console.log("Database initialized successfully");

    }catch(error){
        console.error("Error connecting to database:", error);
        process.exit(1);
    }
}