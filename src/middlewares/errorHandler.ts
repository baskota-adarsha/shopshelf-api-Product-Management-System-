import type { Request, Response, NextFunction } from "express";
import { logger } from "../config/logger";

export const notFound = (_req: Request, res: Response): void => {
  res.status(404).json({ message: "Route not found" });
};
export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  logger.error(err.message, {
    method: req.method,
    url: req.originalUrl,
    stack: err.stack,
  });
  res.status(500).json({ message: "Something went wrong" });
};
