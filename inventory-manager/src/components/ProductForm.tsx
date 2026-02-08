"use client";

import { FormEvent, useState } from "react";
import { Product } from "@/types";

const emptyForm: Omit<Product, "id"> = {
  name: "",
  sku: "",
  category: "",
  cost: 0,
  price: 0,
  stock: 0,
  reorderPoint: 0,
  supplier: "",
  notes: "",
};

export function ProductForm({
  onCreate,
  categories,
}: {
  onCreate: (product: Product) => void;
  categories: string[];
}) {
  const [form, setForm] = useState(emptyForm);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const id = crypto.randomUUID();
    onCreate({ id, ...form });
    setForm(emptyForm);
  };

  return (
    <form
      className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:grid-cols-2"
      onSubmit={handleSubmit}
    >
      <div>
        <label className="text-sm font-medium text-slate-600">Product Name</label>
        <input
          required
          value={form.name}
          onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
          className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-base focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
        />
      </div>
      <div>
        <label className="text-sm font-medium text-slate-600">SKU</label>
        <input
          required
          value={form.sku}
          onChange={(event) => setForm((prev) => ({ ...prev, sku: event.target.value }))}
          className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-base focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
        />
      </div>
      <div>
        <label className="text-sm font-medium text-slate-600">Category</label>
        <input
          list="category-options"
          required
          value={form.category}
          onChange={(event) => setForm((prev) => ({ ...prev, category: event.target.value }))}
          className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-base focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
        />
        <datalist id="category-options">
          {categories.map((category) => (
            <option key={category} value={category} />
          ))}
        </datalist>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-sm font-medium text-slate-600">Cost</label>
          <input
            required
            type="number"
            min={0}
            step={0.01}
            value={form.cost}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, cost: Number(event.target.value) }))
            }
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-base focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-slate-600">Price</label>
          <input
            required
            type="number"
            min={0}
            step={0.01}
            value={form.price}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, price: Number(event.target.value) }))
            }
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-base focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-sm font-medium text-slate-600">Stock</label>
          <input
            required
            type="number"
            min={0}
            value={form.stock}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, stock: Number(event.target.value) }))
            }
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-base focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-slate-600">Reorder Point</label>
          <input
            required
            type="number"
            min={0}
            value={form.reorderPoint}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, reorderPoint: Number(event.target.value) }))
            }
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-base focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
          />
        </div>
      </div>
      <div>
        <label className="text-sm font-medium text-slate-600">Supplier</label>
        <input
          required
          value={form.supplier}
          onChange={(event) => setForm((prev) => ({ ...prev, supplier: event.target.value }))}
          className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-base focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
        />
      </div>
      <div className="lg:col-span-2">
        <label className="text-sm font-medium text-slate-600">Notes</label>
        <textarea
          value={form.notes}
          onChange={(event) => setForm((prev) => ({ ...prev, notes: event.target.value }))}
          className="mt-1 h-20 w-full resize-none rounded-lg border border-slate-200 px-3 py-2 text-base focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
        />
      </div>
      <div className="lg:col-span-2 flex justify-end">
        <button
          type="submit"
          className="rounded-full bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-700"
        >
          Add Product
        </button>
      </div>
    </form>
  );
}
