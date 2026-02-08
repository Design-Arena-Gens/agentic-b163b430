"use client";

import { useEffect, useMemo, useState } from "react";
import { KpiCard } from "@/components/KpiCard";
import { ProductForm } from "@/components/ProductForm";
import { ProductTable } from "@/components/ProductTable";
import { SalesForm } from "@/components/SalesForm";
import { SalesTable } from "@/components/SalesTable";
import { Sparkline } from "@/components/Sparkline";
import { DashboardState, Product, Sale } from "@/types";
import { loadState, persistState, clearState } from "@/utils/storage";
import { defaultState } from "@/utils/sampleData";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

function snapshotProducts(products: Product[]) {
  return products.map((product) => ({
    id: product.id,
    stock: product.stock,
    price: product.price,
    cost: product.cost,
  }));
}

function upsertSnapshot(
  snapshots: DashboardState["snapshots"],
  products: Product[],
  referenceDate = new Date(),
) {
  const nextSnapshot = {
    date: referenceDate.toISOString(),
    products: snapshotProducts(products),
  };
  if (snapshots.length === 0) return [nextSnapshot];

  const latest = snapshots[0];
  const sameDay =
    new Date(latest.date).toISOString().slice(0, 10) ===
    referenceDate.toISOString().slice(0, 10);

  if (sameDay) {
    const [, ...rest] = snapshots;
    return [nextSnapshot, ...rest];
  }

  return [nextSnapshot, ...snapshots].slice(0, 12);
}

function getDailySalesSeries(sales: Sale[]) {
  const days = 14;
  const today = new Date();
  return Array.from({ length: days })
    .map((_, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() - (days - index - 1));
      const key = date.toISOString().slice(0, 10);
      const total = sales
        .filter((sale) => sale.date.slice(0, 10) === key)
        .reduce((sum, sale) => sum + sale.total, 0);
      return total;
    })
    .slice(-days);
}

function aggregateSalesByProduct(sales: Sale[]) {
  return sales.reduce<Record<string, { quantity: number; revenue: number }>>((acc, sale) => {
    const current = acc[sale.productId] ?? { quantity: 0, revenue: 0 };
    acc[sale.productId] = {
      quantity: current.quantity + sale.quantity,
      revenue: current.revenue + sale.total,
    };
    return acc;
  }, {});
}

function cloneState(state: DashboardState): DashboardState {
  return {
    products: state.products.map((product) => ({ ...product })),
    sales: state.sales.map((sale) => ({ ...sale })),
    snapshots: state.snapshots.map((snapshot) => ({
      date: snapshot.date,
      products: snapshot.products.map((product) => ({ ...product })),
    })),
  };
}

export default function Home() {
  const [state, setState] = useState<DashboardState>(() => {
    const stored = loadState();
    return stored ? cloneState(stored) : cloneState(defaultState);
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [channelFilter, setChannelFilter] = useState<"all" | Sale["salesChannel"]>("all");

  useEffect(() => {
    persistState(state);
  }, [state]);

  const categories = useMemo(() => {
    return Array.from(new Set(state.products.map((product) => product.category))).sort();
  }, [state.products]);

  const filteredProducts = useMemo(() => {
    return state.products.filter((product) => {
      const matchCategory = categoryFilter === "all" || product.category === categoryFilter;
      const matchSearch =
        searchTerm.trim().length === 0 ||
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.sku.toLowerCase().includes(searchTerm.toLowerCase());
      return matchCategory && matchSearch;
    });
  }, [state.products, categoryFilter, searchTerm]);

  const filteredSales = useMemo(() => {
    const sales = channelFilter === "all"
      ? state.sales
      : state.sales.filter((sale) => sale.salesChannel === channelFilter);
    return [...sales].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [state.sales, channelFilter]);

  const totalInventoryCost = useMemo(() => {
    return state.products.reduce((sum, product) => sum + product.stock * product.cost, 0);
  }, [state.products]);

  const potentialRevenue = useMemo(() => {
    return state.products.reduce((sum, product) => sum + product.stock * product.price, 0);
  }, [state.products]);

  const lowStockProducts = useMemo(() => {
    return state.products.filter((product) => product.stock <= product.reorderPoint);
  }, [state.products]);

  const last30DaysRevenue = useMemo(() => {
    const start = new Date();
    start.setDate(start.getDate() - 30);
    return state.sales
      .filter((sale) => new Date(sale.date) >= start)
      .reduce((sum, sale) => sum + sale.total, 0);
  }, [state.sales]);

  const averageOrderValue = useMemo(() => {
    if (state.sales.length === 0) return 0;
    const total = state.sales.reduce((sum, sale) => sum + sale.total, 0);
    return total / state.sales.length;
  }, [state.sales]);

  const salesAggregation = useMemo(() => aggregateSalesByProduct(state.sales), [state.sales]);

  const topPerformers = useMemo(() => {
    return state.products
      .map((product) => ({
        product,
        stats: salesAggregation[product.id] ?? { quantity: 0, revenue: 0 },
      }))
      .sort((a, b) => b.stats.revenue - a.stats.revenue)
      .slice(0, 5);
  }, [state.products, salesAggregation]);

  const salesSeries = useMemo(() => getDailySalesSeries(state.sales), [state.sales]);

  const handleCreateProduct = (product: Product) => {
    setState((prev) => {
      const products = [...prev.products, product];
      return {
        ...prev,
        products,
        snapshots: upsertSnapshot(prev.snapshots, products),
      };
    });
  };

  const handleDeleteProduct = (id: string) => {
    setState((prev) => {
      const products = prev.products.filter((product) => product.id !== id);
      return {
        ...prev,
        products,
        snapshots: upsertSnapshot(prev.snapshots, products),
      };
    });
  };

  const handleAdjustStock = (id: string, adjustment: number) => {
    setState((prev) => {
      const products = prev.products.map((product) => {
        if (product.id !== id) return product;
        const nextStock = Math.max(product.stock + adjustment, 0);
        return { ...product, stock: nextStock };
      });
      return {
        ...prev,
        products,
        snapshots: upsertSnapshot(prev.snapshots, products),
      };
    });
  };

  const handleCreateSale = (sale: Sale) => {
    setState((prev) => {
      const product = prev.products.find((item) => item.id === sale.productId);
      if (!product) return prev;

      const products = prev.products.map((item) => {
        if (item.id !== sale.productId) return item;
        return { ...item, stock: Math.max(item.stock - sale.quantity, 0) };
      });

      const sales = [...prev.sales, sale].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
      );

      return {
        ...prev,
        products,
        sales,
        snapshots: upsertSnapshot(prev.snapshots, products, new Date(sale.date)),
      };
    });
  };

  const handleDeleteSale = (id: string) => {
    setState((prev) => {
      const sale = prev.sales.find((item) => item.id === id);
      if (!sale) return prev;

      const sales = prev.sales.filter((item) => item.id !== id);
      const products = prev.products.map((product) => {
        if (product.id !== sale.productId) return product;
        return { ...product, stock: product.stock + sale.quantity };
      });

      return {
        ...prev,
        products,
        sales,
        snapshots: upsertSnapshot(prev.snapshots, products),
      };
    });
  };

  const handleResetDemo = () => {
    clearState();
    setState(cloneState(defaultState));
  };

  const salesChannelCounts = useMemo(() => {
    return state.sales.reduce(
      (acc, sale) => {
        acc[sale.salesChannel] += 1;
        return acc;
      },
      {
        "in-store": 0,
        online: 0,
        phone: 0,
        other: 0,
      } as Record<Sale["salesChannel"], number>,
    );
  }, [state.sales]);

  const lastSnapshot = state.snapshots[0];

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-10 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
              Shop Management Suite
            </p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-900 lg:text-4xl">
              Inventory & Sales Control Center
            </h1>
            <p className="mt-3 max-w-2xl text-sm text-slate-500">
              Track stock levels, monitor turnover, and keep sales on pace with a single,
              retail-ready workspace. Data persists locally in your browser so you can
              continue where you left off.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 text-sm text-slate-500">
            <button
              type="button"
              onClick={handleResetDemo}
              className="rounded-full border border-slate-200 px-4 py-2 font-medium text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
            >
              Reset demo data
            </button>
            <span className="flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Real-time cache
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-7xl flex-col gap-10 px-6 pt-10">
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            label="Inventory Value"
            value={currency.format(totalInventoryCost)}
            hint="Current cost value on hand"
            icon={<span>📦</span>}
            trend={lastSnapshot && state.snapshots[1]
              ? (() => {
                  const lastTotal = state.snapshots[1].products.reduce(
                    (sum, item) => sum + item.stock * item.cost,
                    0,
                  );
                  const diff = totalInventoryCost - lastTotal;
                  const diffPercent = lastTotal === 0 ? 0 : (diff / lastTotal) * 100;
                  return {
                    direction: diff >= 0 ? "up" : "down",
                    value: `${diff >= 0 ? "+" : ""}${diffPercent.toFixed(1)}%`,
                  };
                })()
              : undefined}
          />
          <KpiCard
            label="30-Day Sales"
            value={currency.format(last30DaysRevenue)}
            hint="Gross revenue from the last 30 days"
            icon={<span>💳</span>}
            trend={{ direction: last30DaysRevenue >= 2000 ? "up" : "down", value: "Target" }}
          />
          <KpiCard
            label="Avg Order Value"
            value={currency.format(Math.round(averageOrderValue))}
            hint="Across all sales"
            icon={<span>📈</span>}
          />
          <KpiCard
            label="Low Stock Items"
            value={`${lowStockProducts.length}`}
            hint="Below the reorder point"
            icon={<span>⚠️</span>}
            trend={{ direction: lowStockProducts.length === 0 ? "up" : "down", value: lowStockProducts.length === 0 ? "Healthy" : "Action" }}
          />
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Sales Pulse</h2>
                <p className="text-sm text-slate-500">Daily gross revenue over the last two weeks</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <div className="rounded-full bg-slate-100 px-4 py-2 text-xs font-medium text-slate-500">
                  Total {currency.format(salesSeries.reduce((sum, value) => sum + value, 0))}
                </div>
                <div className="rounded-full border border-slate-200 px-4 py-2 text-xs font-medium text-slate-500">
                  Potential {currency.format(potentialRevenue)}
                </div>
              </div>
            </div>
            <div className="mt-6 flex items-end justify-between gap-6">
              <Sparkline data={salesSeries} color="#2563eb" />
              <div className="text-xs text-slate-500">
                <div className="font-semibold text-slate-700">Channel breakdown</div>
                <ul className="mt-2 space-y-1">
                  <li>🏬 In-store · {salesChannelCounts["in-store"]} orders</li>
                  <li>🛒 Online · {salesChannelCounts.online} orders</li>
                  <li>☎️ Phone · {salesChannelCounts.phone} orders</li>
                  <li>🔄 Other · {salesChannelCounts.other} orders</li>
                </ul>
              </div>
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Top Performers</h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-600">
              {topPerformers.map(({ product, stats }) => (
                <li key={product.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                  <div>
                    <div className="font-semibold text-slate-900">{product.name}</div>
                    <div className="text-xs text-slate-400">{product.category} · {product.sku}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium text-slate-700">{stats.quantity} sold</div>
                    <div className="text-xs text-emerald-600">{currency.format(stats.revenue)}</div>
                  </div>
                </li>
              ))}
              {topPerformers.length === 0 ? (
                <li className="rounded-xl bg-slate-50 px-4 py-8 text-center text-xs text-slate-400">
                  Record sales to surface top performers.
                </li>
              ) : null}
            </ul>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Inventory</h2>
                <p className="text-sm text-slate-500">
                  Search, filter and keep tabs on unit economics for each SKU.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  placeholder="Search by name or SKU"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  className="w-48 rounded-full border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
                />
                <select
                  value={categoryFilter}
                  onChange={(event) => setCategoryFilter(event.target.value)}
                  className="rounded-full border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
                >
                  <option value="all">All categories</option>
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <ProductTable
              products={filteredProducts}
              onDelete={handleDeleteProduct}
              onAdjustStock={handleAdjustStock}
            />
          </div>
          <div className="space-y-6">
            <ProductForm onCreate={handleCreateProduct} categories={categories} />
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6">
              <h3 className="text-base font-semibold text-rose-600">Reorder alerts</h3>
              <ul className="mt-4 space-y-3 text-sm text-rose-500">
                {lowStockProducts.length === 0 ? (
                  <li className="text-rose-400">All products above reorder point 🎉</li>
                ) : (
                  lowStockProducts.map((product) => (
                    <li key={product.id} className="flex items-center justify-between">
                      <span>{product.name}</span>
                      <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-rose-500">
                        {product.stock} units
                      </span>
                    </li>
                  ))
                )}
              </ul>
            </div>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">Sales Ledger</h2>
              <select
                value={channelFilter}
                onChange={(event) => setChannelFilter(event.target.value as typeof channelFilter)}
                className="rounded-full border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
              >
                <option value="all">All channels</option>
                <option value="in-store">In-store</option>
                <option value="online">Online</option>
                <option value="phone">Phone</option>
                <option value="other">Other</option>
              </select>
            </div>
            <SalesTable sales={filteredSales} products={state.products} onDelete={handleDeleteSale} />
          </div>
          <div className="space-y-6">
            <SalesForm products={state.products} onCreate={handleCreateSale} />
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-base font-semibold text-slate-900">Inventory timeline</h3>
              <p className="mt-1 text-xs text-slate-500">
                Weekly snapshots show how on-hand units evolve across all SKUs.
              </p>
              <div className="mt-4 space-y-3">
                {state.snapshots.map((snapshot) => {
                  const totalUnits = snapshot.products.reduce((sum, item) => sum + item.stock, 0);
                  const totalValue = snapshot.products.reduce(
                    (sum, item) => sum + item.stock * item.cost,
                    0,
                  );
                  return (
                    <div
                      key={snapshot.date}
                      className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600"
                    >
                      <div>
                        <div className="font-medium text-slate-900">
                          {new Date(snapshot.date).toLocaleDateString(undefined, {
                            month: "short",
                            day: "numeric",
                          })}
                        </div>
                        <div className="text-xs text-slate-400">{totalUnits} units</div>
                      </div>
                      <div className="text-right text-sm font-semibold text-slate-700">
                        {currency.format(totalValue)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
