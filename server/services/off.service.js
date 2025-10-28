// server/services/off.service.js
const axios = require("axios");

function toNumberOrNull(x) {
  const n = Number(x);
  return Number.isFinite(n) ? n : null;
}

function gToMg(g) {
  const n = toNumberOrNull(g);
  return n == null ? null : n * 1000;
}

async function fetchOFFByEAN(ean) {
  const url = `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(ean)}.json`;
  const { data } = await axios.get(url, { timeout: 10000 });
  if (!data || data.status !== 1) return null;

  const p = data.product || {};
  const n = p.nutriments || {};

  // Campos base
  const base = {
    ean,
    nombre: p.product_name || p.generic_name || "Producto sin nombre",
    marca: (p.brands || "").split(",")[0]?.trim() || null,
    imagen: p.image_front_url || p.image_url || null,

    // kcal/100g ó cálculo por macros si faltan (esto lo hace el controller si no hay kcal)
    kcal_100g: toNumberOrNull(n["energy-kcal_100g"]),

    carbs_100g: toNumberOrNull(n.carbohydrates_100g),
    prote_100g: toNumberOrNull(n.proteins_100g),
    grasa_100g: toNumberOrNull(n.fat_100g),
    fibra_100g: toNumberOrNull(n.fiber_100g),

    // Extras que pediste ver/guardar
    azucares_100g: toNumberOrNull(n.sugars_100g),
    grasa_sat_100g: toNumberOrNull(n["saturated-fat_100g"]),
    sodio_mg_100g: gToMg(n.sodium_100g),              // OFF trae sodio en g/100g → convertimos a mg
    sal_100g: toNumberOrNull(n.salt_100g),            // g/100g

    cantidad_label: p.quantity || p.serving_size || null,
    paises_text: p.countries || null,
    categorias_text: p.categories || null,

    off_url: p.url || null,

    vitaminas: {
      vit_a: toNumberOrNull(n["vitamin-a_100g"]),
      vit_c: toNumberOrNull(n["vitamin-c_100g"]),
      vit_d: toNumberOrNull(n["vitamin-d_100g"]),
      vit_e: toNumberOrNull(n["vitamin-e_100g"]),
      calcio: toNumberOrNull(n["calcium_100g"]),
      hierro: toNumberOrNull(n["iron_100g"])
    },

    // Snapshot compacto por si luego quieres mostrar otros campos tal cual vinieron
    off_raw: {
      product_name: p.product_name,
      generic_name: p.generic_name,
      brands: p.brands,
      quantity: p.quantity,
      countries: p.countries,
      categories: p.categories,
      url: p.url,
      image_url: p.image_url,
      image_front_url: p.image_front_url
    }
  };

  return base;
}

module.exports = { fetchOFFByEAN };
