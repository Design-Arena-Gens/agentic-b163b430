import { DashboardState } from "@/types";

const now = new Date();

const sampleProducts = [
  {
    id: "prd-001",
    name: "Classic Denim Jacket",
    sku: "CDJ-001",
    category: "Apparel",
    cost: 28,
    price: 65,
    stock: 42,
    reorderPoint: 15,
    supplier: "BlueWear Co.",
    notes: "Best seller in fall season",
  },
  {
    id: "prd-002",
    name: "Leather Wallet",
    sku: "LW-002",
    category: "Accessories",
    cost: 12,
    price: 35,
    stock: 120,
    reorderPoint: 50,
    supplier: "Urban Goods",
  },
  {
    id: "prd-003",
    name: "Running Shoes",
    sku: "RS-003",
    category: "Footwear",
    cost: 40,
    price: 95,
    stock: 28,
    reorderPoint: 20,
    supplier: "Stride Athletics",
  },
  {
    id: "prd-004",
    name: "Graphic Tee",
    sku: "GT-004",
    category: "Apparel",
    cost: 8,
    price: 25,
    stock: 200,
    reorderPoint: 80,
    supplier: "PrintMasters",
  },
  {
    id: "prd-005",
    name: "Canvas Backpack",
    sku: "CB-005",
    category: "Accessories",
    cost: 22,
    price: 60,
    stock: 18,
    reorderPoint: 12,
    supplier: "Trailblazer",
  },
];

const sampleSales = [
  {
    id: "sale-001",
    productId: "prd-001",
    quantity: 4,
    unitPrice: 65,
    discount: 0,
    total: 260,
    date: new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1).toISOString(),
    salesChannel: "online" as const,
    customerName: "Emily Carter",
  },
  {
    id: "sale-002",
    productId: "prd-003",
    quantity: 2,
    unitPrice: 95,
    discount: 10,
    total: 180,
    date: new Date(now.getFullYear(), now.getMonth(), now.getDate() - 3).toISOString(),
    salesChannel: "in-store" as const,
    customerName: "James Lee",
  },
  {
    id: "sale-003",
    productId: "prd-002",
    quantity: 5,
    unitPrice: 35,
    discount: 0,
    total: 175,
    date: new Date(now.getFullYear(), now.getMonth(), now.getDate() - 5).toISOString(),
    salesChannel: "online" as const,
    customerName: "Sophia Turner",
  },
  {
    id: "sale-004",
    productId: "prd-004",
    quantity: 8,
    unitPrice: 25,
    discount: 5,
    total: 195,
    date: new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7).toISOString(),
    salesChannel: "in-store" as const,
    customerName: "Michael Smith",
  },
];

const sampleSnapshots = Array.from({ length: 6 }).map((_, idx) => {
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - idx * 7);
  return {
    date: date.toISOString(),
    products: sampleProducts.map((product) => ({
      id: product.id,
      stock: Math.max(product.stock - idx * Math.ceil(Math.random() * 4), 0),
      cost: product.cost,
      price: product.price,
    })),
  };
});

export const defaultState: DashboardState = {
  products: sampleProducts,
  sales: sampleSales,
  snapshots: sampleSnapshots,
};
