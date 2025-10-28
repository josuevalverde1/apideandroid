module.exports = (err, _req, res, _next) => {
  console.error("❌ Error:", err);
  const status = err.status || 500;
  let message = err.message || "Error interno";
  // Mensaje de MySQL bonito
  if (err.code === "ER_DUP_ENTRY") message = "Email ya registrado";
  res.status(status).json({ error: message });
};
