"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getProducts } from "@/services/productService";

import {
  Search,
  ShoppingBag,
  Folder,
  ShoppingCart,
  Users,
  TrendingUp,
  X,
  ArrowRight,
} from "lucide-react";
type FilterType = "All" | "Categories" | "Promos" | "Active";

type Order = {
  id: string;
  customerName: string;
  productName: string;
  quantity: number;
  totalPrice: number;
  orderDate: string;
  paymentMethod: "Cash" | "KPay" | "WavePay";
  status: "Pending" | "Completed" | "Cancelled";
};

export default function Dashboard() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterType>("All");
  const [notice, setNotice] = useState("");
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalCustomers, setTotalCustomers] = useState(0);
  const [orders, setOrders] = useState<Order[]>([]);

  // Load Orders from localStorage
  useEffect(() => {
    const loadOrders = () => {
      const savedOrders = localStorage.getItem("orders");

      if (savedOrders) {
        try {
          setOrders(JSON.parse(savedOrders));
        } catch {
          setOrders([]);
        }
      } else {
        setOrders([]);
      }
    };

    loadOrders();

    // Refresh orders when returning to this page
    window.addEventListener("focus", loadOrders);

    return () => {
      window.removeEventListener("focus", loadOrders);
    };
  }, []);

  useEffect(() => {
    let active = true;

    Promise.resolve().then(() => {
      const data = localStorage.getItem("shopsphere_customers");
      const customers = data ? JSON.parse(data) : [];

      if (active) {
        setTotalCustomers(customers.length);
      }
    });
  const [totalProducts, setTotalProducts] = useState(0);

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

    return () => {
      active = false;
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

  const filters: FilterType[] = ["All", "Categories", "Promos", "Active"];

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

        {/* Search */}
        <div className="flex w-full max-w-xs items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3">
          <Search size={18} className="text-gray-400" />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search..."
            className="w-full bg-transparent text-sm outline-none"
          />

          {search && (
            <button onClick={() => setSearch("")} aria-label="Clear search">
              <X size={16} className="text-gray-400" />
            </button>
          )}
        </div>
      </div>

      {/* Filter Buttons */}
      <div className="flex flex-wrap justify-end gap-2">
        {filters.map((item) => (
          <button
            key={item}
            onClick={() => {
              setFilter(item);
              setSearch("");
            }}
            className={`rounded-full border px-4 py-2 text-xs font-medium transition ${
              filter === item
                ? "border-teal-600 bg-teal-600 text-white"
                : "border-gray-200 bg-white text-gray-600 hover:bg-teal-50"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.title}
              onClick={item.action}
              className={`${item.color} rounded-xl border border-gray-200 p-5 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-md`}
            >
              <div className="flex items-center justify-between">
                <p className="font-medium text-gray-800">{item.title}</p>

                <Icon size={20} className="text-[#8271a5]" />
              </div>

              <h2 className="mt-3 text-4xl font-semibold text-gray-900">
                {item.value.toLocaleString()}
              </h2>

              <div className="mt-2 flex items-center justify-between">
                <span className="text-xs text-gray-500">{item.note}</span>

                <ArrowRight size={15} className="text-gray-400" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Search Empty State */}
      {search && (
        <div className="rounded-xl border bg-white p-10 text-center shadow-sm">
          <Search size={30} className="mx-auto text-gray-300" />

          <h3 className="mt-3 font-semibold text-gray-700">No Results Found</h3>

          <p className="mt-1 text-sm text-gray-400">
            No data is available to search yet.
          </p>

          <button
            onClick={() => setSearch("")}
            className="mt-4 text-sm text-[#8271a5] hover:underline"
          >
            Clear Search
          </button>
        </div>
      )}

      {/* Main Dashboard Content */}
      {!search && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[2fr_1fr]">
          {/* Recent Orders */}
          {(filter === "All" || filter === "Active") && (
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b px-5 py-5">
                <div>
                  <h2 className="text-xl font-semibold">Recent Orders</h2>

                  <p className="mt-1 text-xs text-gray-500">
                    Latest customer orders
                  </p>
                </div>

                <a
                  href="/orders"
                  className="flex items-center gap-1 text-sm text-[#8271a5] hover:underline"
                >
                  View All
                  <ArrowRight size={15} />
                </a>
              </div>

              {/* Show Orders or Empty Message */}
              <div className="overflow-x-auto">
                {orders.length === 0 ? (
                  <div className="flex min-h-[230px] flex-col items-center justify-center p-6 text-center">
                    <div className="mb-4 rounded-full bg-[#eee9f8] p-5">
                      <ShoppingCart size={30} className="text-[#8271a5]" />
                    </div>

                    <h3 className="font-semibold text-gray-700">
                      No Orders Yet
                    </h3>

                    <p className="mt-2 max-w-xs text-sm text-gray-400">
                      Orders will appear here after they are created.
                    </p>

                    <a
                      href="/orders"
                      className="mt-4 rounded-lg border border-[#8271a5] px-4 py-2 text-sm text-[#8271a5] hover:bg-[#eee9f8]"
                    >
                      Order Management
                    </a>
                  </div>
                ) : (
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b bg-gray-50 text-gray-500">
                        <th className="p-3">Order ID</th>
                        <th className="p-3">Customer</th>
                        <th className="p-3">Product</th>
                        <th className="p-3">Total Amount</th>
                        <th className="p-3">Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {orders
                        .slice()
                        .reverse()
                        .slice(0, 5)
                        .map((order) => (
                          <tr
                            key={order.id}
                            className="border-b last:border-b-0 hover:bg-gray-50"
                          >
                            <td className="p-3 font-medium text-gray-700">
                              {order.id}
                            </td>

                            <td className="p-3 text-gray-600">
                              {order.customerName}
                            </td>

                            <td className="p-3 text-gray-600">
                              {order.productName}
                            </td>

                            <td className="p-3 font-medium text-gray-700">
                              {Number(order.totalPrice).toLocaleString()} MMK
                            </td>

                            <td className="p-3">
                              <span
                                className={`rounded-full px-3 py-1 text-xs font-medium ${
                                  order.status === "Completed"
                                    ? "bg-green-100 text-green-700"
                                    : order.status === "Cancelled"
                                      ? "bg-red-100 text-red-700"
                                      : "bg-yellow-100 text-yellow-700"
                                }`}
                              >
                                {order.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {/* Right Panel */}
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            {/* All */}
            {filter === "All" && (
              <>
                <h2 className="mb-6 text-xl font-semibold">
                  Top Categories & Active Promos
                </h2>

                <div className="mb-6">
                  <h3 className="mb-3 font-semibold">Top Categories</h3>

                  <div className="flex flex-col items-center py-5 text-center">
                    <Folder size={30} className="text-[#8271a5]" />

                    <p className="mt-3 text-sm font-medium text-gray-600">
                      No Categories Yet
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                      Categories will appear here after they are created.
                    </p>

                    <button
                      onClick={() =>
                        setNotice(
                          "Category Management has not been developed yet.",
                        )
                      }
                      className="mt-3 text-sm text-[#8271a5] hover:underline"
                    >
                      Manage Categories →
                    </button>
                  </div>
                </div>

                <hr className="my-5" />

                <h3 className="mb-3 font-semibold">Active Promos</h3>

                <p className="py-3 text-sm text-gray-400">
                  No active promotions yet.
                </p>
              </>
            )}

            {/* Categories */}
            {filter === "Categories" && (
              <>
                <h2 className="text-xl font-semibold">Categories</h2>

                <div className="flex flex-col items-center py-12 text-center">
                  <Folder size={32} className="text-[#8271a5]" />

                  <p className="mt-3 font-medium">No Categories Yet</p>

                  <p className="mt-2 text-xs text-gray-400">
                    Category module is not available yet.
                  </p>

                  <button
                    onClick={() =>
                      setNotice(
                        "Category Management has not been developed yet.",
                      )
                    }
                    className="mt-4 rounded-lg bg-[#8271a5] px-4 py-2 text-sm text-white"
                  >
                    Category Management
                  </button>
                </div>
              </>
            )}

            {/* Promos */}
            {filter === "Promos" && (
              <>
                <h2 className="text-xl font-semibold">Promotions</h2>

                <div className="flex flex-col items-center py-12 text-center">
                  <TrendingUp size={32} className="text-[#8271a5]" />

                  <p className="mt-3 font-medium">No Promotions Yet</p>

                  <p className="mt-2 text-xs text-gray-400">
                    Promotion management has not been added yet.
                  </p>
                </div>
              </>
            )}

            {/* Active */}
            {filter === "Active" && (
              <>
                <h2 className="text-xl font-semibold">Active</h2>

                <div className="flex flex-col items-center py-12 text-center">
                  <Users size={32} className="text-[#8271a5]" />

                  <p className="mt-3 font-medium">No Active Data Yet</p>

                  <p className="mt-2 text-xs text-gray-400">
                    Active customer and order information will appear here after
                    the modules are developed.
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Notification Modal */}
      {notice && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold">ShopSphere</h2>

              <button onClick={() => setNotice("")}>
                <X size={20} className="text-gray-500" />
              </button>
            </div>

            <div className="mb-5 rounded-xl bg-[#eee9f8] p-4">
              <ShoppingBag size={26} className="text-[#8271a5]" />

              <p className="mt-3 text-sm text-gray-700">{notice}</p>
            </div>

            <button
              onClick={() => setNotice("")}
              className="w-full rounded-lg bg-[#8271a5] py-2.5 text-sm font-medium text-white hover:bg-[#70608f]"
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );

}
