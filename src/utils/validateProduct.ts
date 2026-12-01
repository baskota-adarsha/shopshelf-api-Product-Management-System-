import type { ProductInput } from "../types/product";
type Body = Record<string, unknown>;
type Result = { input: Partial<ProductInput> } | { error: string };
export function readProduct(body: Body, partial = false): Result {
  const input: Partial<ProductInput> = {};

  if (!partial || body.name !== undefined) {
    if (typeof body.name !== "string" || body.name.trim() === "") {
      return { error: "name is required" };
    }

    input.name = body.name.trim();
  }

  if (!partial || body.price !== undefined) {
    if (typeof body.price !== "number" || body.price < 0) {
      return { error: "price must be a number, 0 or more" };
    }
    input.price = body.price;
  }

  if (body.stock !== undefined) {
    if (
      typeof body.stock !== "number" ||
      !Number.isInteger(body.stock) ||
      body.stock < 0
    ) {
      return { error: "stock must be a whole number, 0 or more" };
    }
    input.stock = body.stock;
  }

  if (body.description !== undefined) {
    input.description = String(body.description);
  }

  if (body.category !== undefined) {
    if (typeof body.category !== "string" && body.category !== null) {
      return { error: "Category must be string or null" };
    }
    input.category = body.category?.trim() ?? null;
  }

  return { input };
}
