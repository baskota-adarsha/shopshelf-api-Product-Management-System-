import { sequelize } from "../config/database";
import { Product } from "../models/product";
import {
  ensureElasticSearchIndex,
  indexProduct,
} from "../services/search.service";
import { toData } from "../utils/productData";

async function main() {
  await ensureElasticSearchIndex();
  const rows = await Product.findAll();
  for (const row of rows) await indexProduct(toData(row));
  console.log(`Reindexed ${rows.length} products`);
  await sequelize.close();
  process.exit(0);
}
main().catch((err) => {
  console.log("Reindex failed");
  process.exit(1);
});
