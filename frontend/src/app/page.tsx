
"use client";
import { useRouter } from "next/navigation";
import { getProducts } from "@/services/productService";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  Search,
  Package,
  Folder,
  ShoppingCart,
  Users,
} from "lucide-react";
import type { CatalogItem, Category, Promotion } from "../types/category";
import { getItems } from "../services/categoryService";

type DashboardFilter = "All" | "Categories" | "Promos" | "Active";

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
  const [items, setItems] = useState<CatalogItem[]>([]);
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<DashboardFilter>("All");

  // Load category and promotion data
  useEffect(() => {
    setItems(getItems());
  }, []);

  // Active Categories
  const activeCategories = items.filter(
    (item): item is Category =>
      item.type === "category" &&
      item.status === "Active"
  );

  // Active Promotions
  const activePromotions = items.filter(
    (item): item is Promotion =>
      item.type === "promo" &&
      item.status === "Active"
  );

  // Search Categories
  const filteredCategories = activeCategories.filter(
    (item) =>
      item.name.toLowerCase().includes(search.toLowerCase())
  );

  // Search Promotions
  const filteredPromotions = activePromotions.filter(
    (item) =>
      item.code.toLowerCase().includes(search.toLowerCase())
  );

  // Filter settings
  const showCategories =
    filter === "All" ||
    filter === "Categories" ||
    filter === "Active";

  const showPromotions =
    filter === "All" ||
    filter === "Promos" ||
    filter === "Active";

  const filters: DashboardFilter[] = [
    "All",
    "Categories",
    "Promos",
    "Active",
  ];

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
        <div className="rounded-2xl border border-[#e3d8f4] bg-[#eee9f8] p-5 shadow-sm">

          <div className="flex items-center justify-between">
            <p className="font-medium text-gray-800">
              Total Products
            </p>

            <Package size={22} className="text-[#8271a5]" />
          </div>

          <h2 className="mt-3 text-5xl font-semibold text-gray-900">
            0
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            View All
          </p>

        </div>


        {/* Active Categories - My Module */}
        <Link
          href="/categories"
          className="rounded-2xl border border-[#f1d0d0] bg-[#fce7e7] p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
        >

          <div className="flex items-center justify-between">
            <p className="font-medium text-gray-800">
              Active Categories
            </p>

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
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">

          <div className="flex items-center justify-between">
            <p className="font-medium text-gray-800">
              Total Orders
            </p>

            <ShoppingCart size={22} className="text-[#159b9b]" />
          </div>

          <h2 className="mt-3 text-5xl font-semibold text-gray-900">
            0
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            View All
          </p>

        </div>


        {/* Total Customers */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">

          <div className="flex items-center justify-between">
            <p className="font-medium text-gray-800">
              Total Customers
            </p>

            <Users size={22} className="text-[#8271a5]" />
          </div>

          <h2 className="mt-3 text-5xl font-semibold text-gray-900">
            0
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            View All
          </p>

        </div>

      </div>


      {/* Bottom Section */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">

        {/* Recent Orders - Other Member's Module */}
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm xl:col-span-2">

          <div className="border-b border-gray-200 p-5">
            <h2 className="text-xl font-semibold text-gray-900">
              Recent Orders
            </h2>
          </div>

          {/* Reserved for other member's code */}
          <div className="min-h-[280px]" />

        </div>


        {/* Top Categories & Active Promos - My Module */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">

          <h2 className="mb-6 text-xl font-semibold text-gray-900">
            Top Categories & Active Promos
          </h2>


          {/* Top Categories */}
          {showCategories && (

            <div className="mb-6">

              <div className="mb-4 flex items-center justify-between">

                <h3 className="font-semibold text-gray-900">
                  Top Categories
                </h3>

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

                        <span className="text-xl">
                          {category.emoji}
                        </span>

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

                <h3 className="font-semibold text-gray-900">
                  Active Promos
                </h3>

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
