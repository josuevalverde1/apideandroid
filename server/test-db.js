const conexion = require("./config/db");

console.log("🚀 Probando conexión a MySQL...");

// Ejecuta una consulta de prueba
conexion.query("SELECT 1 + 1 AS solution", (error, results) => {
  if (error) {
    console.error("❌ Error en la consulta:", error);
    return;
  }
  console.log("✅ Test de conexión exitoso. Resultado:", results[0].solution);
  conexion.end(); // Cierra la conexión
});