"use client";

import { useEffect, useState } from "react";
import { Product } from "@/types/products";
import {
  getProducts,
  saveProducts,
  getNextProductId,
} from "@/services/productService";
import "./product.css";

const FALLBACK_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">
      <rect width="120" height="120" rx="14" fill="#eee9f8"/>
      <path d="M36 78l16-20 12 15 10-12 10 17H36z" fill="#8271a5"/>
      <circle cx="46" cy="44" r="7" fill="#8271a5"/>
    </svg>
  `);

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const emptyForm = {
    name: "",
    category: "Laptop",
    price: "",
    stock: "",
    description: "",
    image: "",
  };

  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    setProducts(getProducts());
  }, []);

  const updateProducts = (data: Product[]) => {
    setProducts(data);
    saveProducts(data);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      return;
    }

    if (file.size > 1024 * 1024) {
      alert("Image size must be less than 1MB.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setForm((prev) => ({
        ...prev,
        image: reader.result as string,
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const productData = {
      name: form.name.trim(),
      category: form.category,
      price: Number(form.price),
      stock: Number(form.stock),
      description: form.description.trim(),
      image: form.image.trim() || FALLBACK_IMAGE,
    };

    if (editId !== null) {
      const updated = products.map((p) =>
        p.id === editId ? { ...p, ...productData } : p
      );
      updateProducts(updated);
    } else {
      const nextId = getNextProductId(products);
      const newProduct: Product = {
        id: nextId,
        ...productData,
      };
      updateProducts([...products, newProduct]);
    }

    setForm(emptyForm);
    setEditId(null);
    setShowForm(false);
  };

  const handleEdit = (product: Product) => {
    setForm({
      name: product.name,
      category: product.category,
      price: String(product.price),
      stock: String(product.stock),
      description: product.description,
      image: product.image || "",
    });

    setEditId(product.id);
    setShowForm(true);
  };

  const handleDelete = (id: number) => {
    if (!window.confirm("Delete this product?")) return;

    const filtered = products.filter((p) => p.id !== id);
    updateProducts(filtered);
  };

  const filteredProducts = products.filter((p) => {
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      String(p.id).includes(q) ||
      p.category.toLowerCase().includes(q);

    const matchCategory = category === "All" || p.category === category;

    return matchSearch && matchCategory;
  });

  const totalProducts = products.length;
  const totalStock = products.reduce((sum, p) => sum + Number(p.stock || 0), 0);

  return (
    <div className="products-page space-y-6">
      {/* Header */}
      <div className="products-header flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage your store products
          </p>
        </div>

        <button
          type="button"
          className="add-btn rounded-xl bg-[#8271a5] px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#70608f]"
          onClick={() => {
            setForm(emptyForm);
            setEditId(null);
            setShowForm(true);
          }}
        >
          + Add Product
        </button>
      </div>

      {/* Summary Cards (Dashboard color matched) */}
      <div className="product-summary grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="summary-card-purple rounded-xl border border-gray-200 bg-[#eee9f8] p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-700">Total Products</p>
          <h2 className="mt-2 text-3xl font-semibold text-gray-900">
            {totalProducts.toLocaleString()}
          </h2>
        </div>

        <div className="summary-card-rose rounded-xl border border-gray-200 bg-[#fce7e7] p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-700">Total Stock</p>
          <h2 className="mt-2 text-3xl font-semibold text-gray-900">
            {totalStock.toLocaleString()}
          </h2>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="product-toolbar flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <input
          type="text"
          placeholder="Search product or ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-xs rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm outline-none focus:border-[#8271a5]"
        />

        <div className="flex flex-wrap gap-2">
          {["All", "Laptop", "Accessories", "Monitor"].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full border px-4 py-1.5 text-xs font-medium transition ${
                category === cat
                  ? "border-teal-600 bg-teal-600 text-white"
                  : "border-gray-200 bg-white text-gray-600 hover:bg-teal-50"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Product Table: Product ID first, then Image */}
      <div className="product-table overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-gray-200 bg-[#f9f8fc] text-xs font-semibold uppercase tracking-wider text-gray-600">
                <th className="px-5 py-3.5">Product ID</th>
                <th className="px-5 py-3.5">Image</th>
                <th className="px-5 py-3.5">Product Name</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Price (MMK)</th>
                <th className="px-5 py-3.5">Stock</th>
                <th className="px-5 py-3.5">Description</th>
                <th className="px-5 py-3.5">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 text-sm">
              {filteredProducts.length > 0 ? (
                filteredProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-[#faf9fd]">
                    <td className="px-5 py-3.5 font-semibold text-gray-900">
                      #{product.id}
                    </td>

                    <td className="px-5 py-3.5">
                      <img
                        src={product.image || FALLBACK_IMAGE}
                        alt={product.name}
                        className="product-image"
                      />
                    </td>

                    <td className="px-5 py-3.5 font-medium text-gray-900">
                      {product.name}
                    </td>

                    <td className="px-5 py-3.5">
                      <span className="category-badge rounded-full border border-[#dcd3f0] bg-[#eee9f8] px-3 py-1 text-xs font-medium text-[#8271a5]">
                        {product.category}
                      </span>
                    </td>

                    <td className="px-5 py-3.5 font-medium text-gray-800">
                      {product.price.toLocaleString()}
                    </td>

                    <td className="px-5 py-3.5 font-semibold text-gray-800">
                      {product.stock}
                    </td>

                    <td className="px-5 py-3.5 text-gray-600">
                      {product.description}
                    </td>

                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          className="edit-btn rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 transition hover:border-[#8271a5] hover:bg-[#eee9f8] hover:text-[#8271a5]"
                          onClick={() => handleEdit(product)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="delete-btn rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-600 transition hover:border-rose-200 hover:bg-[#fce7e7]"
                          onClick={() => handleDelete(product.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="empty px-6 py-10 text-center text-gray-400">
                    No products found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Update Modal Form */}
      {showForm && (
        <div className="modal-overlay fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4">
          <div className="product-modal max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-gray-200 bg-white p-6 shadow-xl">
            <h2 className="mb-4 text-lg font-bold text-gray-900">
              {editId !== null ? `Update Product #${editId}` : "Add New Product"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-700">
                  Product Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="Enter product name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-sm outline-none focus:border-[#8271a5]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-700">
                  Category
                </label>
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-[#8271a5]"
                >
                  <option value="Laptop">Laptop</option>
                  <option value="Accessories">Accessories</option>
                  <option value="Monitor">Monitor</option>
                  <option value="Monitor">Phone</option>
                </select>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-gray-700">
                    Price (MMK)
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    placeholder="Enter price"
                    value={form.price}
                    onChange={(e) =>
                      setForm({ ...form, price: e.target.value })
                    }
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-sm outline-none focus:border-[#8271a5]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-gray-700">
                    Stock
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    placeholder="Enter stock"
                    value={form.stock}
                    onChange={(e) =>
                      setForm({ ...form, stock: e.target.value })
                    }
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-sm outline-none focus:border-[#8271a5]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-700">
                  Description
                </label>
                <textarea
                  placeholder="Enter description"
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-sm outline-none focus:border-[#8271a5]"
                />
              </div>

              {/* Image Section - Available on both Add & Edit */}
              <div className="image-section rounded-xl border border-gray-200 bg-[#f9f8fc] p-3.5">
                <label className="text-xs font-semibold text-gray-700">
                  Product Image URL
                </label>

                <input
                  type="url"
                  placeholder="Enter image URL"
                  value={form.image.startsWith("data:") ? "" : form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#8271a5]"
                />

                <p className="or-text">OR</p>

                <label className="text-xs font-semibold text-gray-700">
                  Upload Product Image
                </label>

                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleImageUpload}
                />

                {form.image && (
                  <div className="image-preview">
                    <img src={form.image} alt="Product Preview" />

                    <button
                      type="button"
                      className="remove-image"
                      onClick={() => setForm({ ...form, image: "" })}
                    >
                      Remove Image
                    </button>
                  </div>
                )}
              </div>

              <div className="modal-actions mt-5 flex items-center justify-end gap-2.5 border-t border-gray-100 pt-4">
                <button
                  type="button"
                  className="cancel-btn rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
                  onClick={() => {
                    setShowForm(false);
                    setEditId(null);
                    setForm(emptyForm);
                  }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-btn rounded-xl bg-[#8271a5] px-5 py-2 text-sm font-medium text-white shadow-sm hover:bg-[#70608f]"
                >
                  {editId !== null ? "Update" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}