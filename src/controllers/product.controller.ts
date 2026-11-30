import type { Request, Response } from "express";
import { listProducts } from "../services/product.service";
const readId = (req: Request): number | null => {
  const id = Number(req.params.id);
  return Number.isInteger(id) && id > 0 ? id : null;
};
export async function list(req: Request, res: Response) {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
  const category =
    typeof req.query.category === "string" && req.query.category !== ""
      ? req.query.category
      : undefined;

  res.json(await listProducts({ page, limit, category }));
}
