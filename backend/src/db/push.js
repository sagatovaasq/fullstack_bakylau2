import "dotenv/config";
import { readFile } from "node:fs/promises";
import pg from "pg";

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
const sql = await readFile(new URL("../../sql/schema.sql", import.meta.url), "utf8");
await client.query(sql);
await client.end();
console.log("Database schema created.");
