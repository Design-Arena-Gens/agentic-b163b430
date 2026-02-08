import { Product, Sale } from "@/types";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

export function SalesTable({
  sales,
  products,
  onDelete,
}: {
  sales: Sale[];
  products: Product[];
  onDelete: (id: string) => void;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <table className="min-w-full divide-y divide-slate-100">
        <thead className="bg-slate-50 text-left text-sm font-semibold text-slate-600">
          <tr>
            <th className="px-4 py-3">Date</th>
            <th className="px-4 py-3">Product</th>
            <th className="px-4 py-3">Channel</th>
            <th className="px-4 py-3">Customer</th>
            <th className="px-4 py-3">Qty</th>
            <th className="px-4 py-3">Net</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-sm">
          {sales.map((sale) => {
            const product = products.find((item) => item.id === sale.productId);
            return (
              <tr key={sale.id} className="bg-white">
                <td className="px-4 py-3 text-slate-500">{formatDate(sale.date)}</td>
                <td className="px-4 py-3">
                  <div className="font-medium text-slate-900">{product?.name ?? "Deleted product"}</div>
                  <div className="text-xs text-slate-400">SKU: {product?.sku ?? "—"}</div>
                </td>
                <td className="px-4 py-3 text-slate-500 capitalize">{sale.salesChannel.replace("-", " ")}</td>
                <td className="px-4 py-3 text-slate-500">{sale.customerName}</td>
                <td className="px-4 py-3 text-slate-500">{sale.quantity}</td>
                <td className="px-4 py-3 text-slate-500">{formatCurrency(sale.total)}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    className="rounded-full border border-rose-200 px-3 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                    onClick={() => onDelete(sale.id)}
                  >
                    Remove
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {sales.length === 0 ? (
        <div className="px-6 py-10 text-center text-sm text-slate-400">
          No sales recorded yet. Record one to see it here.
        </div>
      ) : null}
    </div>
  );
}
