// server/controllers/ingestas.controller.js
const { pool } = require("../config/db");
const { fetchOFFByEAN } = require("../services/off.service");

// kcal desde macros por 100g
function kcalFromMacros100(carbs, prote, grasa) {
  const c = Number(carbs || 0);
  const p = Number(prote || 0);
  const g = Number(grasa || 0);
  return 4 * c + 4 * p + 9 * g;
}

function nnum(v) {
  return v === undefined || v === null || v === "" ? null : Number(v);
}

// POST /api/ingestas (manual o producto)
exports.createIngesta = async (req, res) => {
  const b = req.body || {};
  if (!b.usuario_id) return res.status(400).json({ error: "usuario_id es requerido" });
  if (!b.tipo_comida) return res.status(400).json({ error: "tipo_comida es requerido" });
  if (!b.fuente) return res.status(400).json({ error: "fuente es requerida" });

  const payload = {
    usuario_id: Number(b.usuario_id),
    tipo_comida: String(b.tipo_comida),
    fuente: String(b.fuente),

    nombre: null, marca: null, imagen_url: null, ean: null,
    gramos: null, porciones: null,

    kcal_100g: null, carbs_100g: null, prote_100g: null, grasa_100g: null, fibra_100g: null,
    azucares_100g: null, grasa_sat_100g: null, sodio_mg_100g: null, sal_100g: null,

    cantidad_label: null, paises_text: null, categorias_text: null, off_url: null,
    vitaminas_json: null, off_raw: null,

    kcal_consumidas: 0, carbs_g_consum: null, prote_g_consum: null, grasa_g_consum: null
  };

  if (payload.fuente === "manual") {
    const gramos = nnum(b.gramos) ?? 0;

    payload.nombre = b.nombre?.trim() || "Alimento";
    payload.gramos = gramos;
    payload.kcal_100g = nnum(b.kcal_100g);
    payload.carbs_100g = nnum(b.carbs_100g) ?? 0;
    payload.prote_100g = nnum(b.prote_100g) ?? 0;
    payload.grasa_100g = nnum(b.grasa_100g) ?? 0;
    payload.fibra_100g = nnum(b.fibra_100g);

    const kcal100 =
      payload.kcal_100g != null
        ? payload.kcal_100g
        : kcalFromMacros100(payload.carbs_100g, payload.prote_100g, payload.grasa_100g);

    payload.kcal_consumidas = (kcal100 / 100) * gramos;
    payload.carbs_g_consum = (payload.carbs_100g / 100) * gramos;
    payload.prote_g_consum = (payload.prote_100g / 100) * gramos;
    payload.grasa_g_consum = (payload.grasa_100g / 100) * gramos;

  } else if (payload.fuente === "producto") {
    if (!b.ean) return res.status(400).json({ error: "ean requerido para fuente=producto" });
    const info = await fetchOFFByEAN(String(b.ean).trim());
    if (!info) return res.status(404).json({ error: "Producto no encontrado en Open Food Facts" });

    // Datos “detalles” que pediste guardar
    payload.ean = info.ean;
    payload.nombre = info.nombre || "Producto";
    payload.marca = info.marca || null;
    payload.imagen_url = info.imagen || null;

    payload.kcal_100g = nnum(info.kcal_100g);
    payload.carbs_100g = nnum(info.carbs_100g);
    payload.prote_100g = nnum(info.prote_100g);
    payload.grasa_100g = nnum(info.grasa_100g);
    payload.fibra_100g = nnum(info.fibra_100g);

    payload.azucares_100g = nnum(info.azucares_100g);
    payload.grasa_sat_100g = nnum(info.grasa_sat_100g);
    payload.sodio_mg_100g = nnum(info.sodio_mg_100g);
    payload.sal_100g = nnum(info.sal_100g);

    payload.cantidad_label = info.cantidad_label || null;
    payload.paises_text = info.paises_text || null;
    payload.categorias_text = info.categorias_text || null;
    payload.off_url = info.off_url || null;
    payload.vitaminas_json = info.vitaminas ? JSON.stringify(info.vitaminas) : null;
    payload.off_raw = info.off_raw ? JSON.stringify(info.off_raw) : null;

    // Consumo
    let gramos = nnum(b.gramos) ?? 0;
    const porciones = nnum(b.porciones);
    const tam_porcion_g = nnum(b.tam_porcion_g);
    if (!gramos && porciones && tam_porcion_g) {
      gramos = porciones * tam_porcion_g;
      payload.porciones = porciones;
    }
    if (!gramos) return res.status(400).json({ error: "Debes enviar gramos o porciones con tam_porcion_g" });
    payload.gramos = gramos;

    const kcal100 =
      payload.kcal_100g != null
        ? payload.kcal_100g
        : kcalFromMacros100(payload.carbs_100g, payload.prote_100g, payload.grasa_100g);

    payload.kcal_consumidas = (kcal100 / 100) * gramos;
    payload.carbs_g_consum = payload.carbs_100g != null ? (payload.carbs_100g / 100) * gramos : null;
    payload.prote_g_consum = payload.prote_100g != null ? (payload.prote_100g / 100) * gramos : null;
    payload.grasa_g_consum = payload.grasa_100g != null ? (payload.grasa_100g / 100) * gramos : null;

  } else {
    return res.status(400).json({ error: "fuente inválida" });
  }

  // INSERT con todos los campos y fecha_hora = NOW()
  const sql = `
    INSERT INTO ingestas
      (usuario_id, fecha_hora, tipo_comida, fuente, nombre, gramos, porciones,
       kcal_100g, carbs_100g, prote_100g, grasa_100g, fibra_100g, vitaminas_json,
       ean, marca, imagen_url,
       cantidad_label, paises_text, categorias_text,
       azucares_100g, grasa_sat_100g, sodio_mg_100g, sal_100g,
       off_url, off_raw,
       kcal_consumidas, carbs_g_consum, prote_g_consum, grasa_g_consum)
    VALUES
      (?, NOW(), ?, ?, ?, ?, ?,
       ?, ?, ?, ?, ?, ?,
       ?, ?, ?,
       ?, ?, ?,
       ?, ?, ?, ?,
       ?, ?,
       ?, ?, ?, ?)
  `;

  const values = [
    payload.usuario_id,
    payload.tipo_comida, payload.fuente, payload.nombre, payload.gramos, payload.porciones,
    payload.kcal_100g, payload.carbs_100g, payload.prote_100g, payload.grasa_100g, payload.fibra_100g, payload.vitaminas_json,
    payload.ean, payload.marca, payload.imagen_url,
    payload.cantidad_label, payload.paises_text, payload.categorias_text,
    payload.azucares_100g, payload.grasa_sat_100g, payload.sodio_mg_100g, payload.sal_100g,
    payload.off_url, payload.off_raw,
    payload.kcal_consumidas, payload.carbs_g_consum, payload.prote_g_consum, payload.grasa_g_consum
  ];

  const [result] = await pool.query(sql, values);
  return res.json({ ok: true, id: result.insertId, ...payload });
};

// GET /api/ingestas?usuario_id=1&fecha=YYYY-MM-DD
exports.listIngestas = async (req, res) => {
  const { usuario_id, fecha } = req.query;
  if (!usuario_id || !fecha) return res.status(400).json({ error: "usuario_id y fecha son requeridos" });

  const [rows] = await pool.query(
    `SELECT * FROM ingestas WHERE usuario_id=? AND fecha_key=? ORDER BY fecha_hora DESC`,
    [usuario_id, fecha]
  );
  return res.json(rows);
};

// GET /api/ingestas/totales?usuario_id=1&fecha=YYYY-MM-DD
exports.totalesDia = async (req, res) => {
  const { usuario_id, fecha } = req.query;
  if (!usuario_id || !fecha) return res.status(400).json({ error: "usuario_id y fecha son requeridos" });

  const [rows] = await pool.query(
    `SELECT usuario_id, fecha, kcal_total, carbs_g_total, prote_g_total, grasa_g_total
     FROM v_totales_dia WHERE usuario_id=? AND fecha=?`,
    [usuario_id, fecha]
  );
  return res.json(rows[0] || {
    usuario_id: Number(usuario_id), fecha,
    kcal_total: 0, carbs_g_total: 0, prote_g_total: 0, grasa_g_total: 0
  });
};

// GET /api/ingestas/producto/:ean
exports.getProductoByEAN = async (req, res) => {
  const info = await fetchOFFByEAN(String(req.params.ean || "").trim());
  if (!info) return res.status(404).json({ error: "Producto no encontrado" });
  return res.json(info);
};
