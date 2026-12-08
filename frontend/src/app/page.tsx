"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  Search,
  Package,
  Folder,
  ShoppingCart,
  Users,
  CalendarDays,
} from "lucide-react";

import type { CatalogItem, Category, Promotion } from "../services/categories/category.types";
import type { Order } from "../services/orders/order.types";

import { getItems } from "../services/categories/category.service";
import { getProducts } from "../services/products/product.service";
import { getOrders } from "../services/orders/order.service";

type DashboardFilter = "All" | "Categories" | "Promos" | "Active";

export default function Dashboard() {
  const [items, setItems] = useState<CatalogItem[]>([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalOrders, setTotalOrders] = useState(0);
  const [totalCustomers, setTotalCustomers] = useState(0);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<DashboardFilter>("All");

<<<<<<< Updated upstream
  // Load all dashboard data
=======
  // Load Customers
>>>>>>> Stashed changes
  useEffect(() => {
    let active = true;

    const loadDashboard = () => {
      try {
        const products = getProducts();
        const orders = getOrders();
        const categories = getItems();

        const customerData = localStorage.getItem("shopsphere_customers");

        const customers = customerData ? JSON.parse(customerData) : [];

        if (!active) return;

        setTotalProducts(products.length);
        setTotalOrders(orders.length);
        setTotalCustomers(Array.isArray(customers) ? customers.length : 0);

        setRecentOrders(
          [...orders].sort(
            (a, b) =>
              new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime(),
          ),
        );

        setItems(categories);
      } catch (error) {
        console.error("Dashboard loading error:", error);
      }
<<<<<<< Updated upstream
    };

    Promise.resolve().then(loadDashboard);

    window.addEventListener("productsUpdated", loadDashboard);
    window.addEventListener("ordersUpdated", loadDashboard);
    window.addEventListener("customersUpdated", loadDashboard);
    window.addEventListener("storage", loadDashboard);

    return () => {
      active = false;

      window.removeEventListener("productsUpdated", loadDashboard);
      window.removeEventListener("ordersUpdated", loadDashboard);
      window.removeEventListener("customersUpdated", loadDashboard);
      window.removeEventListener("storage", loadDashboard);
    };
  }, []);
=======
    });

    return () => {
      active = false;
    };
  }, []);

  // Load Products
  useEffect(() => {
    const syncProductCount = () => {
      setTotalProducts(getProducts().length);
    };

    syncProductCount();

    window.addEventListener("productsUpdated", syncProductCount);
    window.addEventListener("storage", syncProductCount);

    return () => {
      window.removeEventListener("productsUpdated", syncProductCount);
      window.removeEventListener("storage", syncProductCount);
    };
  }, []);
  const stats = [
    {
      title: "Total Products",
      value: totalProducts,
      note:
        totalProducts > 0
          ? `${totalProducts} products in store`
          : "No products available yet",
      icon: ShoppingBag,
      color: "bg-[#eee9f8]",
      action: () => setNotice("Product Management has not been developed yet."),
    },
    {
      title: "Active Categories",
      value: 0,
      note: "No categories available",
      icon: Folder,
      color: "bg-[#fce7e7]",
      action: () =>
        setNotice("Category Management has not been developed yet."),
    },
    {
      title: "Total Orders",
      value: orders.length,
      note: `${orders.length} orders available`,
      icon: ShoppingCart,
      color: "bg-white",
      action: () => setNotice(`Your store has ${orders.length} orders.`),
    },
    {
      title: "Total Customers",
      value: totalCustomers,
      note: `${totalCustomers} customers available`,
      icon: Users,
      color: "bg-white",
      action: () => router.push("/customers"),
    },
  ];
>>>>>>> Stashed changes

  // Active Categories
  const activeCategories = items.filter(
    (item): item is Category =>
      item.type === "category" && item.status === "Active",
  );

  // Active Promotions
  const activePromotions = items.filter(
    (item): item is Promotion =>
      item.type === "promo" && item.status === "Active",
  );

  // Search Categories
  const filteredCategories = activeCategories.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase()),
  );

  // Search Promotions
  const filteredPromotions = activePromotions.filter((item) =>
    item.code.toLowerCase().includes(search.toLowerCase()),
  );

  const showCategories =
    filter === "All" || filter === "Categories" || filter === "Active";

  const showPromotions =
    filter === "All" || filter === "Promos" || filter === "Active";

  const filters: DashboardFilter[] = ["All", "Categories", "Promos", "Active"];

  const formatPrice = (price: number) =>
    `${Number(price || 0).toLocaleString("en-US")} MMK`;

  const formatDate = (date: string) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }

    return parsedDate.toLocaleDateString("en-GB");
  };

  return (
    <div className="space-y-6">
      {/* Dashboard Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Dashboard Overview
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Get a quick summary of your stores performance and recent activity.
          </p>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-3">
            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-36 bg-transparent text-sm outline-none sm:w-48"
            />

            <Search size={18} className="text-gray-400" />
          </div>

          <div className="flex flex-wrap gap-2">
            {filters.map((item) => (
              <button
                key={item}
                onClick={() => setFilter(item)}
                className={`rounded-full px-4 py-2 text-sm transition ${
                  filter === item
                    ? "bg-[#159b9b] text-white"
                    : "border border-gray-200 bg-white text-gray-700 hover:bg-gray-100"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Total Products */}
        <Link
          href="/products"
          className="rounded-2xl border border-[#e3d8f4] bg-[#eee9f8] p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <p className="font-medium text-gray-800">Total Products</p>

            <Package size={22} className="text-[#8271a5]" />
          </div>

          <h2 className="mt-3 text-5xl font-semibold text-gray-900">
            {totalProducts}
          </h2>

          <p className="mt-2 text-sm text-gray-500">View All</p>
        </Link>

        {/* Active Categories */}
        <Link
          href="/categories"
          className="rounded-2xl border border-[#f1d0d0] bg-[#fce7e7] p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <p className="font-medium text-gray-800">Active Categories</p>

            <Folder size={22} className="text-[#b87985]" />
          </div>

          <h2 className="mt-3 text-5xl font-semibold text-gray-900">
            {activeCategories.length}
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            {activeCategories.length} active categories
          </p>
        </Link>

        {/* Total Orders */}
        <Link
          href="/orders"
          className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <p className="font-medium text-gray-800">Total Orders</p>

            <ShoppingCart size={22} className="text-[#159b9b]" />
          </div>

          <h2 className="mt-3 text-5xl font-semibold text-gray-900">
            {totalOrders}
          </h2>

          <p className="mt-2 text-sm text-gray-500">View All</p>
        </Link>

        {/* Total Customers */}
        <Link
          href="/customers"
          className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <p className="font-medium text-gray-800">Total Customers</p>

            <Users size={22} className="text-[#8271a5]" />
          </div>

          <h2 className="mt-3 text-5xl font-semibold text-gray-900">
            {totalCustomers}
          </h2>

          <p className="mt-2 text-sm text-gray-500">View All</p>
        </Link>
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        {/* Recent Orders */}
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm xl:col-span-2">
          <div className="flex items-center justify-between border-b border-gray-200 p-5">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                Recent Orders
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Latest customer orders
              </p>
            </div>

            <Link
              href="/orders"
              className="text-sm text-[#8271a5] hover:underline"
            >
              View All →
            </Link>
          </div>

          {recentOrders.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-5 py-4">Order ID</th>
                    <th className="px-5 py-4">Customer</th>
                    <th className="px-5 py-4">Product</th>
                    <th className="px-5 py-4">Total</th>
                    <th className="px-5 py-4">Date</th>
                    <th className="px-5 py-4">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {recentOrders.slice(0, 5).map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50">
                      <td className="whitespace-nowrap px-5 py-4 font-medium text-gray-800">
                        {order.id}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                        {order.customerName}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                        {order.productName}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 font-medium text-gray-800">
                        {formatPrice(order.totalPrice)}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-gray-500">
                        {formatDate(order.orderDate)}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            order.status === "Completed"
                              ? "bg-green-100 text-green-700"
                              : order.status === "Pending"
                                ? "bg-yellow-100 text-yellow-700"
                                : "bg-red-100 text-red-700"
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex min-h-[250px] flex-col items-center justify-center text-gray-400">
              <ShoppingCart size={40} className="mb-3 opacity-40" />

              <p className="font-medium">No orders yet</p>

              <p className="mt-1 text-sm">
                Your recent orders will appear here.
              </p>

              <Link
                href="/orders"
                className="mt-4 text-sm text-[#8271a5] hover:underline"
              >
                Go to Orders →
              </Link>
            </div>
          )}
        </div>

        {/* Top Categories & Active Promos */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="mb-6 text-xl font-semibold text-gray-900">
            Top Categories & Active Promos
          </h2>

          {/* Top Categories */}
          {showCategories && (
            <div className="mb-6">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-semibold text-gray-900">Top Categories</h3>

                <Link
                  href="/categories"
                  className="text-xs text-[#8271a5] hover:underline"
                >
                  View All →
                </Link>
              </div>

              {filteredCategories.length > 0 ? (
                <div className="space-y-4">
                  {filteredCategories.slice(0, 3).map((category) => (
                    <div key={category.id}>
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{category.emoji}</span>

                        <span className="text-sm text-gray-800">
                          {category.name}
                        </span>
                      </div>

                      <div className="mt-2 flex items-center justify-between">
                        <div className="h-2 flex-1 rounded-full bg-gray-200">
                          <div className="h-2 w-full rounded-full bg-[#8271a5]" />
                        </div>

                        <span className="ml-3 text-xs text-green-700">
                          Active
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="py-3 text-sm text-gray-400">
                  No active categories found.
                </p>
              )}
            </div>
          )}

          {/* Divider */}
          {showCategories && showPromotions && (
            <hr className="my-5 border-gray-200" />
          )}

          {/* Active Promotions */}
          {showPromotions && (
            <div>
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-semibold text-gray-900">Active Promos</h3>

                <Link
                  href="/categories"
                  className="text-xs text-[#8271a5] hover:underline"
                >
                  View All →
                </Link>
              </div>

              {filteredPromotions.length > 0 ? (
                <div className="space-y-4">
                  {filteredPromotions.map((promo) => (
                    <div
                      key={promo.id}
                      className="flex flex-wrap items-center justify-between gap-2"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-medium text-gray-900">
                          {promo.code}
                        </span>

                        <span className="rounded-full bg-[#f4b5bd] px-2 py-1 text-xs text-[#713c48]">
                          {promo.discount}% OFF
                        </span>
                      </div>

                      <span className="rounded-full bg-[#a5e9df] px-3 py-1 text-xs text-[#28675e]">
                        Active
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="py-3 text-sm text-gray-400">
                  No active promotions found.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
