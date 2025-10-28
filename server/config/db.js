const mysql = require("mysql2/promise");

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: +(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASS || "12345678",
  database: process.env.DB_NAME || "Diabetis08",
  waitForConnections: true,
  connectionLimit: 10,
  namedPlaceholders: true,
});

pool.getConnection()
  .then(c => { console.log("✅ Conexión a la base de datos establecida"); c.release(); })
  .catch(e => console.error("❌ Error de conexión:", e.message));

module.exports = { pool };
