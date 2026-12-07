
"use client";

import { useEffect, useState, type FormEvent } from "react";

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Folder,
  TicketPercent,
} from "lucide-react";

import type {
  CatalogItem,
  Category,
  Promotion,
  ItemStatus,
} from "../../types/category";

import {
  getItems,
  addItem,
  updateItem,
  deleteItem,
} from "../../services/categoryService";

type TabType = "categories" | "promotions";

export default function CategoriesPage() {
  // All data
  const [items, setItems] = useState<CatalogItem[]>([]);

  // Selected tab
  const [activeTab, setActiveTab] =
    useState<TabType>("categories");

  // Search
  const [search, setSearch] = useState("");

  // Modal
  const [showModal, setShowModal] = useState(false);

  // Edit ID
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form data
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("📦");
  const [code, setCode] = useState("");
  const [discount, setDiscount] = useState("20");
  const [status, setStatus] = useState<ItemStatus>("Active");

  // Load data when page opens
  useEffect(() => {
    setItems(getItems());
  }, []);

  // Current tab data
  const tabItems = items.filter((item) =>
    activeTab === "categories"
      ? item.type === "category"
      : item.type === "promo"
  );

  // Search data
  const filteredItems = tabItems.filter((item) => {
    const text =
      item.type === "category" ? item.name : item.code;

    return text.toLowerCase().includes(search.toLowerCase());
  });

  // Open Add Modal
  function handleAdd() {
    setEditingId(null);
    setName("");
    setEmoji("📦");
    setCode("");
    setDiscount("20");
    setStatus("Active");
    setShowModal(true);
  }

  // Close Modal
  function handleClose() {
    setShowModal(false);
    setEditingId(null);
  }

  // Add or Update
  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    let newItem: CatalogItem;

    if (activeTab === "categories") {
      if (!name.trim()) {
        alert("Please enter category name.");
        return;
      }

      const category: Category = {
        id: editingId ?? crypto.randomUUID(),
        type: "category",
        name: name.trim(),
        emoji: emoji.trim() || "📦",
        status,
      };

      newItem = category;
    } else {
      if (!code.trim()) {
        alert("Please enter promotion code.");
        return;
      }

      const discountValue = Number(discount);

      if (
        !Number.isFinite(discountValue) ||
        discountValue < 1 ||
        discountValue > 100
      ) {
        alert("Discount must be between 1 and 100.");
        return;
      }

      const promotion: Promotion = {
        id: editingId ?? crypto.randomUUID(),
        type: "promo",
        code: code.trim().toUpperCase(),
        discount: discountValue,
        status,
      };

      newItem = promotion;
    }

    const updatedItems = editingId
      ? updateItem(newItem)
      : addItem(newItem);

    setItems(updatedItems);
    handleClose();
  }

  // Edit
  function handleEdit(item: CatalogItem) {
    setEditingId(item.id);
    setStatus(item.status);

    if (item.type === "category") {
      setName(item.name);
      setEmoji(item.emoji);
      setActiveTab("categories");
    } else {
      setCode(item.code);
      setDiscount(String(item.discount));
      setActiveTab("promotions");
    }

    setShowModal(true);
  }

  // Delete
  function handleDelete(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this item?"
    );

    if (confirmed) {
      const updatedItems = deleteItem(id);
      setItems(updatedItems);
    }
  }

  // Count
  const categoryCount = items.filter(
    (item) => item.type === "category"
  ).length;

  const promotionCount = items.filter(
    (item) => item.type === "promo"
  ).length;

  return (
    <div className="space-y-6">

      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Categories & Promotions
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage store categories and active discount codes in localStorage.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">

          {/* Add Button */}
          <button
            onClick={handleAdd}
            className="flex items-center gap-2 rounded-xl bg-[#c9b4e8] px-4 py-3 text-sm font-medium text-[#49365f] shadow-sm transition hover:bg-[#bda5e2]"
          >
            <Plus size={18} />
            {activeTab === "categories"
              ? "Add Category"
              : "Add Promotion"}
          </button>

          {/* Search */}
          <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-3">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                activeTab === "categories"
                  ? "Search categories..."
                  : "Search promotions..."
              }
              className="w-40 bg-transparent text-sm outline-none"
            />

            <Search size={18} className="text-gray-400" />
          </div>

        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">

        <button
          onClick={() => {
            setActiveTab("categories");
            setSearch("");
          }}
          className={`px-4 py-3 text-sm font-medium transition ${
            activeTab === "categories"
              ? "border-b-2 border-[#8271a5] bg-[#eee5f8] text-[#70558f]"
              : "text-gray-600 hover:bg-gray-50"
          }`}
        >
          Product Categories
          <span className="ml-2 text-xs">
            ({categoryCount})
          </span>
        </button>

        <button
          onClick={() => {
            setActiveTab("promotions");
            setSearch("");
          }}
          className={`px-4 py-3 text-sm font-medium transition ${
            activeTab === "promotions"
              ? "border-b-2 border-[#8271a5] bg-[#eee5f8] text-[#70558f]"
              : "text-gray-600 hover:bg-gray-50"
          }`}
        >
          Promotions & Discounts
          <span className="ml-2 text-xs">
            ({promotionCount})
          </span>
        </button>

      </div>

      {/* Cards */}
      {filteredItems.length === 0 ? (

        <div className="rounded-xl border bg-white py-16 text-center">

          {activeTab === "categories" ? (
            <Folder size={42} className="mx-auto text-gray-300" />
          ) : (
            <TicketPercent size={42} className="mx-auto text-gray-300" />
          )}

          <h2 className="mt-3 font-semibold text-gray-700">
            {search ? "No Results Found" : "No Items Yet"}
          </h2>

          <p className="mt-1 text-sm text-gray-400">
            {search
              ? "Try searching with another name."
              : "Click the Add button to create a new item."}
          </p>

        </div>

      ) : (

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">

          {filteredItems.map((item) => (

            <div
              key={item.id}
              className={`overflow-hidden rounded-xl border shadow-sm transition hover:-translate-y-1 hover:shadow-md ${
                item.type === "promo"
                  ? "border-[#f3c7cc] bg-[#fce7e7]"
                  : "border-gray-200 bg-white"
              }`}
            >

              {/* Card Information */}
              <div className="min-h-[175px] p-5">

                {item.type === "category" ? (

                  <>
                    <h2 className="text-lg font-semibold text-gray-900">
                      {item.name}
                    </h2>

                    <span className="mt-2 inline-block rounded-full bg-[#a5e9df] px-3 py-1 text-xs text-gray-700">
                      Category
                    </span>

                    <p className="mt-3 text-3xl">
                      {item.emoji}
                    </p>

                    <p className="mt-4 text-sm text-gray-700">
                      Status:{" "}
                      <span
                        className={
                          item.status === "Active"
                            ? "text-green-700"
                            : "text-red-600"
                        }
                      >
                        {item.status}
                      </span>
                    </p>
                  </>

                ) : (

                  <>
                    <h2 className="text-lg font-semibold text-gray-900">
                      {item.code}
                    </h2>

                    <span className="mt-2 inline-block rounded-full bg-[#f4b5bd] px-3 py-1 text-xs text-[#713c48]">
                      Promotion
                    </span>

                    <p className="mt-3 text-3xl">
                      🎁
                    </p>

                    <p className="mt-4 text-sm text-gray-700">
                      Discount: {item.discount}%
                    </p>

                    <p className="mt-1 text-sm text-gray-700">
                      Status:{" "}
                      <span
                        className={
                          item.status === "Active"
                            ? "text-green-700"
                            : "text-red-600"
                        }
                      >
                        {item.status}
                      </span>
                    </p>
                  </>

                )}

              </div>

              {/* Edit and Delete */}
              <div className="flex justify-end gap-4 border-t border-gray-200/70 bg-white/50 px-5 py-3">

                <button
                  onClick={() => handleEdit(item)}
                  className="flex items-center gap-1 text-sm text-gray-700 hover:text-blue-600"
                >
                  <Pencil size={15} />
                  Edit
                </button>

                <button
                  onClick={() => handleDelete(item.id)}
                  className="flex items-center gap-1 text-sm text-[#a66b75] hover:text-red-600"
                >
                  <Trash2 size={15} />
                  Delete
                </button>

              </div>

            </div>

          ))}

        </div>

      )}

      {/* Add / Edit Modal */}
      {showModal && (

        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4">

          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">

            {/* Modal Header */}
            <div className="mb-5 flex items-center justify-between">

              <h2 className="text-xl font-bold text-gray-900">
                {editingId
                  ? "Edit Item"
                  : activeTab === "categories"
                    ? "Add New Category"
                    : "Add New Promotion"}
              </h2>

              <button
                type="button"
                onClick={handleClose}
                className="text-gray-500 hover:text-gray-900"
              >
                <X size={22} />
              </button>

            </div>

            <form onSubmit={handleSubmit} className="space-y-4">

              {/* Category Form */}
              {activeTab === "categories" ? (

                <>
                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Category Name
                    </label>

                    <input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Example: Beauty & Skincare"
                      className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Category Emoji
                    </label>

                    <input
                      value={emoji}
                      onChange={(e) => setEmoji(e.target.value)}
                      placeholder="Example: 🪴"
                      className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm"
                    />
                  </div>
                </>

              ) : (

                /* Promotion Form */
                <>
                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Promotion Code
                    </label>

                    <input
                      required
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      placeholder="Example: FLASHSALE20"
                      className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Discount Percentage (%)
                    </label>

                    <input
                      required
                      type="number"
                      min="1"
                      max="100"
                      value={discount}
                      onChange={(e) => setDiscount(e.target.value)}
                      className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm"
                    />
                  </div>
                </>

              )}

              {/* Status */}
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Status
                </label>

                <select
                  value={status}
                  onChange={(e) =>
                    setStatus(e.target.value as ItemStatus)
                  }
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-3">

                <button
                  type="button"
                  onClick={handleClose}
                  className="flex-1 rounded-lg border border-gray-300 px-4 py-3 text-sm hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="flex-1 rounded-lg bg-[#8271a5] px-4 py-3 text-sm font-medium text-white hover:bg-[#70608f]"
                >
                  {editingId ? "Update" : "Save"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}
