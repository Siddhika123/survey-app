import { Router, Request, Response } from "express";
import db from "../db";

const router = Router();

/** Shape we accept from the client */
type PostBody = {
  responses?: Record<string, unknown>;
  payload?: Record<string, unknown>; // accept legacy key too
};

/** Row returned by SELECT ... FROM submissions */
interface SubmissionRow {
  id: number;
  payload: string;      // stored JSON string
  created_at: string;   // SQLite DATETIME -> string
}

/** POST /api/survey  ->  { id } */
router.post(
  "/",
  (req: Request<{}, { id: number } | { error: string }, PostBody>, res: Response) => {
    const body = req.body ?? {};
    const raw = body.responses ?? body.payload;

    if (!raw || typeof raw !== "object") {
      return res.status(400).json({ error: "Invalid body: expected { responses: {...} }" });
    }

    // Prepare with parameter types for better typing
    const insert = db.prepare<[string]>("INSERT INTO submissions (payload) VALUES (?)");
    const result = insert.run(JSON.stringify(raw));

    // lastInsertRowid can be bigint in newer versions; coerce to number
    const id = Number(result.lastInsertRowid);
    return res.json({ id });
  }
);

/** GET /api/survey/:id  ->  { id, created_at, responses } */
router.get("/:id", (req: Request<{ id: string }>, res: Response) => {
  // Provide row type so TS knows the selected columns
  const select = db.prepare<[string], SubmissionRow>(
    "SELECT id, payload, created_at FROM submissions WHERE id = ?"
  );

  const row = select.get(req.params.id);

  if (!row) return res.status(404).json({ error: "Not found" });

  // row.payload is a string; parse to object
  const parsed = JSON.parse(row.payload) as Record<string, unknown>;
  return res.json({
    id: row.id,
    created_at: row.created_at,
    responses: parsed,
  });
});

export default router;
