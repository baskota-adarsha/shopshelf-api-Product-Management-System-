import express from "express";
import productRoutes from "./routes/product.route";
import { requestLogger } from "./middlewares/requestLogger";
import { errorHandler, notFound } from "./middlewares/errorHandler";
const app = express();
app.use(express.json());
app.use(requestLogger);
app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/products", productRoutes);
app.use(notFound);
app.use(errorHandler);

export default app;
