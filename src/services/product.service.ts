import { Product } from "../models/product";
import type {
  ListParams,
  ProductData,
  ProductInput,
  ProductsPage,
} from "../types/product";
import { toData } from "../utils/productData";
import {
  cacheDelete,
  cacheDeleteByPrefix,
  cacheGet,
  cacheSet,
} from "./cache.service";
import { publishEvent } from "./events.service"; // NEW
import { indexProduct, removeFromIndex } from "./search.service";

const PRODUCT_TTL = 60; // seconds a single product stays in the cache
const LIST_TTL = 30; // seconds a list stays in the cache
const LIST_PREFIX = "products:list:";

// After any change, cached lists are out of date, and so is that one product
async function clearCache(id?: number): Promise<void> {
  if (id !== undefined) await cacheDelete(`product:${id}`);
  await cacheDeleteByPrefix(LIST_PREFIX);
}

export async function listProducts({
  page,
  limit,
  category,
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

  const result: ProductsPage = {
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
  await indexProduct(data); // search
  publishEvent("product.created", data); // NEW: event
  return data;
}

export async function updateProduct(
  id: number,
  changes: Partial<ProductInput>,
): Promise<ProductData | null> {
  const row = await Product.findByPk(id);
  if (!row) return null;

  await row.update(changes);
  const data = toData(row);

  await clearCache(id);
  await indexProduct(data); // search
  publishEvent("product.updated", data); // NEW: event
  return data;
}

export async function deleteProduct(id: number): Promise<boolean> {
  const row = await Product.findByPk(id);
  if (!row) return false;

  const data = toData(row);
  await row.destroy();

  await clearCache(id);
  await removeFromIndex(id); // search
  publishEvent("product.deleted", data); // NEW: event
  return true;
}
