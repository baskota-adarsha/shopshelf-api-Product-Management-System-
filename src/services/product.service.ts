import { Product } from "../models/product";
import {
  ListParams,
  ProductData,
  ProductInput,
  ProductsPage,
  ProductUpdate,
} from "../types/product";
import { toData } from "../utils/productData";

export async function listProducts({
  category,
  limit,
  page,
}: ListParams): Promise<ProductsPage> {
  const { rows, count } = await Product.findAndCountAll({
    where: category ? { category } : {},
    limit,
    offset: (page - 1) * limit,
    order: [
      ["createdAt", "DESC"],
      ["id", "DESC"],
    ],
  });
  return {
    data: rows.map(toData),
    meta: { total: count, page, limit, totalPages: Math.ceil(count / limit) },
  };
}
export async function getProduct(id: number): Promise<ProductData | null> {
  const row = await Product.findByPk(id);
  return row ? toData(row) : null;
}
export async function createProduct(input: ProductInput): Promise<ProductData> {
  const row = await Product.create(input);
  return toData(row);
}
export async function updateProduct(
  id: number,
  changes: ProductUpdate,
): Promise<ProductData | null> {
  const row = await Product.findByPk(id);
  if (!row) return null;
  await row.update(changes);

  return toData(row);
}

export async function deleteProduct(id: number): Promise<boolean> {
  const row = await Product.findByPk(id);
  if (!row) return false;

  await row.destroy();
  return true;
}
