// server/controllers/users.controller.js
const { pool } = require("../config/db");

// GET /api/users
exports.listUsers = async (_req, res) => {
  const [rows] = await pool.query(`
    SELECT id, nombre, email, edad, sexo, peso_kg, altura_cm, created_at
    FROM usuarios
    ORDER BY id DESC
  `);
  res.json({ items: rows });
};

// POST /api/users
exports.createUser = async (req, res) => {
  const { nombre, email, edad, sexo, peso_kg, altura_cm } = req.body || {};

  if (!nombre || !email) {
    return res.status(400).json({ error: "nombre y email son requeridos" });
    }

  const sql = `
    INSERT INTO usuarios (nombre, email, edad, sexo, peso_kg, altura_cm)
    VALUES (?, ?, ?, ?, ?, ?)
  `;
  const vals = [
    nombre,
    email,
    Number.isFinite(+edad) ? +edad : null,
    sexo || null,
    Number.isFinite(+peso_kg) ? +peso_kg : null,
    Number.isFinite(+altura_cm) ? +altura_cm : null,
  ];

  const [result] = await pool.query(sql, vals);
  res.status(201).json({
    id: result.insertId,
    nombre,
    email,
    edad: vals[2],
    sexo: vals[3],
    peso_kg: vals[4],
    altura_cm: vals[5],
  });
};
