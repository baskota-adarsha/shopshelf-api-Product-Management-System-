import express from "express";
import productRoutes from "./routes/product.route";
const app = express();
app.use(express.json());
app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/products", productRoutes);

export default app;
