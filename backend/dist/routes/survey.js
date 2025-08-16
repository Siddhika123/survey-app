"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const db_1 = __importDefault(require("../db"));
const router = (0, express_1.Router)();
/** POST /api/survey  ->  { id } */
router.post("/", (req, res) => {
    const body = req.body ?? {};
    const raw = body.responses ?? body.payload;
    if (!raw || typeof raw !== "object") {
        return res.status(400).json({ error: "Invalid body: expected { responses: {...} }" });
    }
    // Prepare with parameter types for better typing
    const insert = db_1.default.prepare("INSERT INTO submissions (payload) VALUES (?)");
    const result = insert.run(JSON.stringify(raw));
    // lastInsertRowid can be bigint in newer versions; coerce to number
    const id = Number(result.lastInsertRowid);
    return res.json({ id });
});
/** GET /api/survey/:id  ->  { id, created_at, responses } */
router.get("/:id", (req, res) => {
    // Provide row type so TS knows the selected columns
    const select = db_1.default.prepare("SELECT id, payload, created_at FROM submissions WHERE id = ?");
    const row = select.get(req.params.id);
    if (!row)
        return res.status(404).json({ error: "Not found" });
    // row.payload is a string; parse to object
    const parsed = JSON.parse(row.payload);
    return res.json({
        id: row.id,
        created_at: row.created_at,
        responses: parsed,
    });
});
exports.default = router;
