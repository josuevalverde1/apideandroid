const express = require("express");
const ctrl = require("../controllers/ingestas.controller");
const asyncHandler = require("../middleware/asyncHandler");

const r = express.Router();

r.post("/",   asyncHandler(ctrl.createIngesta));
r.get("/",    asyncHandler(ctrl.listIngestas));
r.get("/totales", asyncHandler(ctrl.totalesDia));
r.get("/producto/:ean", asyncHandler(ctrl.getProductoByEAN));

module.exports = r;
