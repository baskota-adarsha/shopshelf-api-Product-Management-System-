import { Client } from "@elastic/elasticsearch";
import { ProductData } from "../types/product";
import { logger } from "../config/logger";

const INDEX = "products";

const client = new Client({
  node: "http://localhost:9200",
  maxRetries: 1,
  requestTimeout: 3000,
});

export async function ensureElasticSearchIndex() {
  const exists = await client.indices.exists({ index: INDEX });
  if (exists) return;

  await client.indices.create({
    index: INDEX,
    mappings: {
      properties: {
        name: { type: "text" },
        description: { type: "text" },
        category: { type: "text" },
        price: { type: "double" },
        stock: { type: "integer" },
        createdAt: { type: "date" },
        updatedAt: { type: "date" },
      },
    },
  });
}
export async function indexProduct(product: ProductData) {
  try {
    await client.index({
      index: INDEX,
      id: String(product.id),
      document: product,
      refresh: "wait_for",
    });
  } catch (error) {
    logger.warn("could not index product, run npm run reindex later ", {
      id: product.id,
      error: String(error),
    });
  }
}
export async function removeFromIndex(id: number) {
  try {
    await client.delete({ index: INDEX, id: String(id), refresh: "wait_for" });
  } catch (error) {
    logger.warn("could not remove product from index", {
      id,
      error: String(error),
    });
  }
}
export async function searchProducts(
  text: string,
  size = 10,
): Promise<ProductData[]> {
  const result = await client.search<ProductData>({
    index: INDEX,
    size,
    query: {
      multi_match: {
        query: text,
        fields: ["name^2", "description", "category"],
        fuzziness: "AUTO",
      },
    },
  });

  return result.hits.hits.map((hit) => hit._source as ProductData);
}
