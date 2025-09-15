// db.js
require('dotenv').config();
const mysql = require('mysql2');

const config = {
  host: process.env.DB_HOST || 'mysql-db',
  user: process.env.DB_USER || 'node_user',
  password: process.env.DB_PASSWORD || 'node_pass',
  database: process.env.DB_NAME || 'node_jwt_db'
};

let db;

function connectWithRetry() {
  db = mysql.createConnection(config);

  db.connect((err) => {
    if (err) {
      console.error("❌ DB connection failed, retrying in 5s:", err.message);
      setTimeout(connectWithRetry, 5000); // retry after 5s
    } else {
      console.log("✅ MySQL connected...");
    }
  });

  db.on("error", (err) => {
    console.error("DB error:", err);
    if (err.code === "PROTOCOL_CONNECTION_LOST" || err.code === "ECONNREFUSED") {
      setTimeout(connectWithRetry, 5000);
    } else {
      console.error("Unexpected DB error:", err);
    }
  });
}

connectWithRetry();

module.exports = () => db;
