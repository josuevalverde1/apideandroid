const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
require("./config/db"); // inicializa pool MySQL

// Rutas
const usersRoutes = require("./routes/users.routes");
const ingestasRoutes = require("./routes/ingestas.routes");

// Middlewares
const errorHandler = require("./middleware/errorHandler");

const app = express();
const PORT = process.env.PORT || 3001;

// Base
app.use(cors());
app.use(express.json({ limit: "20mb" }));

// Servir frontend estático (opcional)
const clientPath = path.join(__dirname, "..", "client");
app.use(express.static(clientPath));

// API
app.use("/api/users", usersRoutes);
app.use("/api/ingestas", ingestasRoutes);

// Salud
app.get("/api/health", (_req, res) => res.json({ ok: true }));

// Handler de errores (siempre al final)
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`✅ Servidor activo en: http://localhost:${PORT}`);
});
