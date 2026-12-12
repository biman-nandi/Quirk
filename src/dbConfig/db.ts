import { Pool } from "pg";

export const pool = new Pool({
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  host: process.env.PGHOST,
  port: Number(process.env.PGPORT),
  database: process.env.PGDATABASE
})

const connectDB = async() => {
  try {
    const res = await pool.query('SELECT NOW()');
    console.log("✅ Database connection successful");
    return res
    
  } catch (error: any) {
    console.log("❌ Database connection failed", error.message)
    process.exit(1)
  }
}

export default connectDB