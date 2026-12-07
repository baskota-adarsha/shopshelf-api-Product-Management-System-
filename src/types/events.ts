export interface ProductEvent {
  type: "product.created" | "product.updated" | "product.deleted";
  payload: { id: number; name: string; stock: number };
  at: string;
}
