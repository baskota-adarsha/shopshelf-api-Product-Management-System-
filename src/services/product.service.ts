import { Product } from "../models/product";
import {
  ListParams,
  ProductData,
  ProductInput,
  ProductsPage,
  ProductUpdate,
} from "../types/product";
import { toData } from "../utils/productData";
import {
  cacheDelete,
  cacheDeleteByPrefix,
  cacheGet,
  cacheSet,
} from "./cache.service";
import { indexProduct, removeFromIndex } from "./search.service";

const PRODUCT_TTL = 60;
const LIST_TTL = 30;
const LIST_PREFIX = "products:list";

async function clearCache(id?: number) {
  if (id !== undefined) await cacheDelete(`product:${id}`);
  await cacheDeleteByPrefix(LIST_PREFIX);
}
export async function listProducts({
  category,
  limit,
  page,
}: ListParams): Promise<ProductsPage> {
  // CACHE-ASIDE: 1) look in Redis  2) if missing, ask the database  3) save the answer
  const key = `${LIST_PREFIX}${page}:${limit}:${category ?? "all"}`;

  const cached = await cacheGet(key);
  if (cached) return cached;
  const { rows, count } = await Product.findAndCountAll({
    where: category ? { category } : {},
    limit,
    offset: (page - 1) * limit,
    order: [
      ["createdAt", "DESC"],
      ["id", "DESC"],
    ],
  });
  const result = {
    data: rows.map(toData),
    meta: { total: count, page, limit, totalPages: Math.ceil(count / limit) },
  };

  await cacheSet(key, result, LIST_TTL);
  return result;
}
export async function getProduct(id: number): Promise<ProductData | null> {
  const key = `product:${id}`;
  const cached = await cacheGet(key);
  if (cached) return cached;
  const row = await Product.findByPk(id);
  if (!row) return null;
  const data = toData(row);
  await cacheSet(key, data, PRODUCT_TTL);
  return data;
}
export async function createProduct(input: ProductInput): Promise<ProductData> {
  const row = await Product.create(input);
  const data = toData(row);
  await clearCache();
  await indexProduct(data);
  return data;
}
export async function updateProduct(
  id: number,
  changes: ProductUpdate,
): Promise<ProductData | null> {
  const row = await Product.findByPk(id);
  if (!row) return null;
  await row.update(changes);
  const data = toData(row);
  await clearCache(id);
  await indexProduct(data);
  return data;
}

export async function deleteProduct(id: number): Promise<boolean> {
  const row = await Product.findByPk(id);
  if (!row) return false;

  await row.destroy();
  await clearCache(id);
  await removeFromIndex(id);
  return true;
}
