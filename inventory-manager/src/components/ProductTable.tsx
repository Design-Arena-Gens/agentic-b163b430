import { Product } from "@/types";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export function ProductTable({
  products,
  onDelete,
  onAdjustStock,
}: {
  products: Product[];
  onDelete: (id: string) => void;
  onAdjustStock: (id: string, adjustment: number) => void;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <table className="min-w-full divide-y divide-slate-100">
        <thead className="bg-slate-50 text-left text-sm font-semibold text-slate-600">
          <tr>
            <th className="px-4 py-3">Product</th>
            <th className="px-4 py-3">Category</th>
            <th className="px-4 py-3">Inventory</th>
            <th className="px-4 py-3">Unit Cost</th>
            <th className="px-4 py-3">Unit Price</th>
            <th className="px-4 py-3">Margin</th>
            <th className="px-4 py-3">Supplier</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-sm">
          {products.map((product) => {
            const margin = product.price - product.cost;
            const marginPercent = product.price ? (margin / product.price) * 100 : 0;
            const lowStock = product.stock <= product.reorderPoint;

            return (
              <tr key={product.id} className={lowStock ? "bg-rose-50" : "bg-white"}>
                <td className="px-4 py-3">
                  <div className="font-medium text-slate-900">{product.name}</div>
                  <div className="text-xs text-slate-400">SKU: {product.sku}</div>
                  {product.notes ? (
                    <div className="mt-1 text-xs text-slate-500">{product.notes}</div>
                  ) : null}
                </td>
                <td className="px-4 py-3 text-slate-500">{product.category}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2 text-slate-900">
                    <span className="font-semibold">{product.stock}</span>
                    <span className="text-xs text-slate-400">units</span>
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                    <button
                      type="button"
                      className="rounded-full border border-slate-200 px-2 py-0.5 text-xs font-medium text-slate-500 hover:border-slate-300"
                      onClick={() => onAdjustStock(product.id, 1)}
                    >
                      + Add 1
                    </button>
                    <button
                      type="button"
                      className="rounded-full border border-slate-200 px-2 py-0.5 text-xs font-medium text-slate-500 hover:border-slate-300"
                      onClick={() => onAdjustStock(product.id, -1)}
                    >
                      - Remove 1
                    </button>
                  </div>
                  {lowStock ? (
                    <div className="mt-2 text-xs font-medium text-rose-500">
                      Below reorder point ({product.reorderPoint})
                    </div>
                  ) : null}
                </td>
                <td className="px-4 py-3 text-slate-500">{formatCurrency(product.cost)}</td>
                <td className="px-4 py-3 text-slate-500">{formatCurrency(product.price)}</td>
                <td className="px-4 py-3 text-slate-500">
                  <div>{formatCurrency(margin)}</div>
                  <div className="text-xs text-emerald-600">{marginPercent.toFixed(0)}% margin</div>
                </td>
                <td className="px-4 py-3 text-slate-500">{product.supplier}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    className="rounded-full border border-rose-200 px-3 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                    onClick={() => onDelete(product.id)}
                  >
                    Remove
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {products.length === 0 ? (
        <div className="px-6 py-10 text-center text-sm text-slate-400">
          Add your first product to start tracking inventory.
        </div>
      ) : null}
    </div>
  );
}
