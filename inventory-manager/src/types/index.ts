export type Product = {
  id: string;
  name: string;
  sku: string;
  category: string;
  cost: number;
  price: number;
  stock: number;
  reorderPoint: number;
  supplier: string;
  notes?: string;
};

export type Sale = {
  id: string;
  productId: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  total: number;
  date: string;
  salesChannel: "in-store" | "online" | "phone" | "other";
  customerName: string;
};

export type InventorySnapshot = {
  date: string;
  products: Array<Pick<Product, "id" | "stock" | "price" | "cost">>;
};

export type DashboardState = {
  products: Product[];
  sales: Sale[];
  snapshots: InventorySnapshot[];
};
