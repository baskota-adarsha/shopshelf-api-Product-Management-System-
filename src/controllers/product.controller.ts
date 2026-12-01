import type { Request, Response } from "express";
import {
  createProduct,
  deleteProduct,
  getProduct,
  listProducts,
  updateProduct,
} from "../services/product.service";
import { readProduct } from "../utils/validateProduct";
import { ProductInput } from "../types/product";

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
export async function getOne(req: Request, res: Response): Promise<void> {
  const id = readId(req);
  if (id === null) {
    res.status(400).json({ message: "id must be a positive number" });
    return;
  }
  const product = await getProduct(id);
  if (!product) {
    res.status(404).json({ message: "Product not found" });
    return;
  }
  res.json(product);
}
export async function create(req: Request, res: Response): Promise<void> {
  const result = readProduct(req.body ?? {});
  if ("error" in result) {
    res.status(400).json({ message: result.error });
    return;
  }
  const product = await createProduct(result.input as ProductInput);
  res.status(201).json(product);
}
export async function update(req: Request, res: Response) {
  const id = readId(req);
  if (id === null) {
    res.status(400).json({ message: "id must be a positive number" });
    return;
  }

  const result = readProduct(req.body ?? {}, true);
  if ("error" in result) {
    res.status(400).json({ message: result.error });
    return;
  }
  const product = await updateProduct(id, result.input);
  if (!product) {
    res.status(404).json({ message: "Product not found" });
    return;
  }
  res.json(product);
}
export async function remove(req: Request, res: Response) {
  const id = readId(req);
  if (id == null) {
    res.status(400).json({ message: "id must be a positive number" });
    return;
  }

  const deleted = await deleteProduct(id);
  if (!deleted) {
    res.status(404).json({ message: "Product not found" });
    return;
  }
  res.status(204).send();
}
