import pool from "../config/database.js";

// Adds columns introduced after the first setup, so an existing database keeps working.
export async function addMissingColumns() {
  try {
    await pool.query("ALTER TABLE quotations ADD COLUMN needed_by DATE NULL");
    console.log("Database updated: added quotations.needed_by");
  } catch (error) {
    if (error.code !== "ER_DUP_FIELDNAME") throw error;
  }
}
