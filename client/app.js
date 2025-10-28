let BASE_API_URL = "http://localhost:3001";

document.getElementById("btnPing").addEventListener("click", async () => {
  const url = document.getElementById("apiUrl").value.trim();
  BASE_API_URL = url;
  try {
    const r = await fetch(BASE_API_URL + "/");
    const text = await r.text();
    alert("✅ Servidor responde: " + text);
  } catch (e) {
    alert("❌ Error al conectar: " + e.message);
  }
});

// Crear comida
document.getElementById("btnCrearComida").addEventListener("click", async () => {
  const usuario_id = Number(document.getElementById("usuarioId").value);
  const tipo = document.getElementById("tipoComida").value;
  const nota = document.getElementById("nota").value;

  try {
    const res = await fetch(`${BASE_API_URL}/api/comidas`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ usuario_id, tipo, nota }),
    });
    const data = await res.json();
    document.getElementById("outCrearComida").textContent = JSON.stringify(data, null, 2);
    if (data.comida_id) document.getElementById("comidaId").value = data.comida_id;
  } catch (e) {
    document.getElementById("outCrearComida").textContent = "Error: " + e.message;
  }
});

// Agregar producto
document.getElementById("btnAgregarEAN").addEventListener("click", async () => {
  const comidaId = document.getElementById("comidaId").value;
  const ean = document.getElementById("ean").value;
  const porciones = document.getElementById("porciones").value;
  const gramos_producto = document.getElementById("gramosProducto").value;

  if (!comidaId || !ean) return alert("Completa Comida ID y EAN");

  try {
    const res = await fetch(`${BASE_API_URL}/api/comidas/${comidaId}/items/barcode`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ean, porciones: Number(porciones), gramos_producto: Number(gramos_producto) }),
    });
    const data = await res.json();
    document.getElementById("outAgregarEAN").textContent = JSON.stringify(data, null, 2);
  } catch (e) {
    document.getElementById("outAgregarEAN").textContent = "Error: " + e.message;
  }
});

// Consultas
document.getElementById("btnResumenHoy").addEventListener("click", async () => {
  const usuarioId = document.getElementById("usuarioIdQ").value;
  const out = document.getElementById("outResumen");
  try {
    const r = await fetch(`${BASE_API_URL}/api/usuarios/${usuarioId}/resumen/hoy`);
    const d = await r.json();
    out.textContent = JSON.stringify(d, null, 2);
  } catch (e) {
    out.textContent = "Error: " + e.message;
  }
});
