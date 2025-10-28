const express = require("express");
const ctrl = require("../controllers/users.controller");
const asyncHandler = require("../middleware/asyncHandler");

const r = express.Router();

r.get("/", asyncHandler(ctrl.listUsers));
r.post("/", asyncHandler(ctrl.createUser));

module.exports = r;
