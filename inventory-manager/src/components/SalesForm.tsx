"use client";

import { FormEvent, useState } from "react";
import { Product, Sale } from "@/types";

const emptySale = {
  productId: "",
  quantity: 1,
  unitPrice: 0,
  discount: 0,
  date: new Date().toISOString().slice(0, 10),
  salesChannel: "in-store" as const,
  customerName: "",
};

export function SalesForm({
  products,
  onCreate,
}: {
  products: Product[];
  onCreate: (sale: Sale) => void;
}) {
  const [form, setForm] = useState(emptySale);

  const updateUnitPrice = (productId: string) => {
    const product = products.find((item) => item.id === productId);
    setForm((prev) => ({ ...prev, productId, unitPrice: product?.price ?? 0 }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const totalBeforeDiscount = form.unitPrice * form.quantity;
    const total = Math.max(totalBeforeDiscount - form.discount, 0);
    const sale: Sale = {
      id: crypto.randomUUID(),
      productId: form.productId,
      quantity: form.quantity,
      unitPrice: form.unitPrice,
      discount: form.discount,
      total,
      date: new Date(form.date).toISOString(),
      salesChannel: form.salesChannel,
      customerName: form.customerName || "Walk-in",
    };
    onCreate(sale);
    setForm(emptySale);
  };

  return (
    <form
      className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:grid-cols-2"
      onSubmit={handleSubmit}
    >
      <div className="lg:col-span-2">
        <label className="text-sm font-medium text-slate-600">Product</label>
        <select
          required
          value={form.productId}
          onChange={(event) => updateUnitPrice(event.target.value)}
          className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-base focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
        >
          <option value="" disabled>
            Choose a product
          </option>
          {products.map((product) => (
            <option key={product.id} value={product.id}>
              {product.name} – {product.sku}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="text-sm font-medium text-slate-600">Quantity</label>
        <input
          required
          type="number"
          min={1}
          value={form.quantity}
          onChange={(event) =>
            setForm((prev) => ({ ...prev, quantity: Number(event.target.value) }))
          }
          className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-base focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
        />
      </div>
      <div>
        <label className="text-sm font-medium text-slate-600">Unit Price</label>
        <input
          required
          type="number"
          min={0}
          step={0.01}
          value={form.unitPrice}
          onChange={(event) =>
            setForm((prev) => ({ ...prev, unitPrice: Number(event.target.value) }))
          }
          className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-base focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
        />
      </div>
      <div>
        <label className="text-sm font-medium text-slate-600">Discount</label>
        <input
          type="number"
          min={0}
          step={0.01}
          value={form.discount}
          onChange={(event) =>
            setForm((prev) => ({ ...prev, discount: Number(event.target.value) }))
          }
          className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-base focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
        />
      </div>
      <div>
        <label className="text-sm font-medium text-slate-600">Date</label>
        <input
          required
          type="date"
          value={form.date}
          onChange={(event) =>
            setForm((prev) => ({ ...prev, date: event.target.value }))
          }
          className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-base focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
        />
      </div>
      <div>
        <label className="text-sm font-medium text-slate-600">Sales Channel</label>
        <select
          value={form.salesChannel}
          onChange={(event) =>
            setForm((prev) => ({ ...prev, salesChannel: event.target.value as typeof prev.salesChannel }))
          }
          className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-base focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
        >
          <option value="in-store">In-store</option>
          <option value="online">Online</option>
          <option value="phone">Phone</option>
          <option value="other">Other</option>
        </select>
      </div>
      <div className="lg:col-span-2">
        <label className="text-sm font-medium text-slate-600">Customer Name</label>
        <input
          placeholder="Walk-in"
          value={form.customerName}
          onChange={(event) =>
            setForm((prev) => ({ ...prev, customerName: event.target.value }))
          }
          className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-base focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
        />
      </div>
      <div className="lg:col-span-2 flex justify-end">
        <button
          type="submit"
          className="rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-500"
        >
          Record Sale
        </button>
      </div>
    </form>
  );
}
