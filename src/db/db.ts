import mysql from "mysql2";
import dotenv from "dotenv";

dotenv.config();

type DbServerConfig = {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
};

const dbServer: DbServerConfig = {
  host: process.env.DB_HOST!,
  port: parseInt(process.env.DB_PORT!, 10),
  user: process.env.DB_USER!,
  password: process.env.DB_PASSWORD!,
  database: process.env.DB_NAME!,
};

// Directly create a connection to the database without SSH
const dbConnection = mysql.createConnection(dbServer);

// Export the connection for use in other parts of your application
export { dbConnection };
