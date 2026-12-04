import type { Request, Response } from "express";
import { searchProducts } from "../services/search.service";
import { logger } from "../config/logger";

export async function search(req: Request, res: Response) {
  const q = typeof req.query.q === "string" ? req.query.q.trim() : "";

  if (!q) {
    res.status(400).json({ message: "q is required e.g /search?q=keyboard" });
    return;
  }

  try {
    const data = await searchProducts(q);
    res.json({ query: q, count: data.length, data });
  } catch (error) {
    logger.error("search failed", { error: String(error) });
    res.status(503).json({ message: "Search is not available right now" });
  }
}
