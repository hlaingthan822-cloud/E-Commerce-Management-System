"use client";

import {
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";

import {
  Search,
  Plus,
  Pencil,
  Trash2,
  Package,
  Boxes,
  X,
  ImagePlus,
  Upload,
} from "lucide-react";

import DeleteConfirmation from "@/components/dialogs/delete-confirmation";

import type { Product } from "@/services/products/product.types";

import {
  getProducts,
  saveProducts,
  getNextProductId,
} from "@/services/products/product.service";

import { getItems } from "@/services/categories/category.service";

const DEFAULT_CATEGORIES = ["Laptop", "Accessories", "Monitor", "Phone"];

const FALLBACK_IMAGE =
  "data:image/svg+xml;charset=UTF-8," +
  encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="300">
      <rect width="100%" height="100%" fill="#f3f0f8"/>
      <text x="50%" y="50%" dominant-baseline="middle"
        text-anchor="middle" fill="#8271a5"
        font-size="20" font-family="Arial">
        No Image
      </text>
    </svg>
  `);

type ProductForm = {
  name: string;
  category: string;
  price: string;
  stock: string;
  description: string;
  image: string;
};

const emptyForm: ProductForm = {
  name: "",
  category: "Laptop",
  price: "",
  stock: "",
  description: "",
  image: "",
};

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);

  const [categoryOptions, setCategoryOptions] =
    useState<string[]>(DEFAULT_CATEGORIES);

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);

  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [formError, setFormError] = useState("");
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const [saving, setSaving] = useState(false);

  // Load products and categories
  const loadData = () => {
    setProducts(getProducts());

    try {
      const items = getItems();

      const categories = items
        .filter((item) => item.type === "category")
        .map((item) => item.name)
        .filter(Boolean);

      setCategoryOptions([...new Set([...DEFAULT_CATEGORIES, ...categories])]);
    } catch (error) {
      console.error("Load categories error:", error);
      setCategoryOptions(DEFAULT_CATEGORIES);
    }
  };

  useEffect(() => {
    loadData();

    window.addEventListener("productsUpdated", loadData);
    window.addEventListener("categoriesUpdated", loadData);

    return () => {
      window.removeEventListener("productsUpdated", loadData);
      window.removeEventListener("categoriesUpdated", loadData);
    };
  }, []);

  // All categories
  const allCategories = useMemo(() => {
    return [
      ...new Set([
        ...DEFAULT_CATEGORIES,
        ...categoryOptions,
        ...products.map((product) => product.category),
      ]),
    ].filter(Boolean);
  }, [categoryOptions, products]);

  // Filter products
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const keyword = search.trim().toLowerCase();

      const matchesSearch =
        product.name.toLowerCase().includes(keyword) ||
        String(product.id).includes(keyword) ||
        product.category.toLowerCase().includes(keyword);

      const matchesCategory =
        selectedCategory === "All" || product.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [products, search, selectedCategory]);

  // Dashboard statistics
  const totalProducts = products.length;

  const totalStock = products.reduce(
    (total, product) => total + Number(product.stock || 0),
    0,
  );

  const lowStock = products.filter((product) => product.stock <= 5).length;

  // Open add modal
  const handleAdd = () => {
    setForm(emptyForm);
    setEditId(null);
    setFormError("");
    setShowForm(true);
  };

  // Open edit modal
  const handleEdit = (product: Product) => {
    setForm({
      name: product.name,
      category: product.category,
      price: String(product.price),
      stock: String(product.stock),
      description: product.description || "",
      image: product.image || "",
    });

    setEditId(product.id);
    setFormError("");
    setShowForm(true);
  };

  // Close modal
  const handleCloseForm = () => {
    setShowForm(false);
    setForm(emptyForm);
    setEditId(null);
    setFormError("");
  };

  // Input change
  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setFormError("");
  };

  // Image upload
  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/png", "image/jpeg", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setFormError("Only PNG, JPG and WEBP images are allowed.");
      e.target.value = "";
      return;
    }

    if (file.size > 1024 * 1024) {
      setFormError("Image size must be less than 1MB.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        setForm((previous) => ({
          ...previous,
          image: reader.result as string,
        }));

        setFormError("");
      }
    };

    reader.onerror = () => {
      setFormError("Unable to read the selected image.");
    };

    reader.readAsDataURL(file);
  };

  // Remove image
  const handleRemoveImage = () => {
    setForm((previous) => ({
      ...previous,
      image: "",
    }));
  };

  // Save product
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (saving) return;

    const productName = form.name.trim();
    const categoryName = form.category.trim();
    const priceText = form.price.trim();
    const stockText = form.stock.trim();

    // Name validation
    if (!productName) {
      setFormError("Product name is required.");
      return;
    }

    // Category validation
    if (!categoryName) {
      setFormError("Please select a category.");
      return;
    }

    // Price validation
    if (!priceText) {
      setFormError("Product price is required.");
      return;
    }

    const price = Number(priceText);

    if (!Number.isFinite(price) || price <= 0) {
      setFormError("Price must be greater than 0.");
      return;
    }

    // Stock validation
    if (!stockText) {
      setFormError("Product stock is required.");
      return;
    }

    const stock = Number(stockText);

    if (!Number.isInteger(stock) || stock < 0) {
      setFormError("Stock must be a whole number and cannot be negative.");
      return;
    }

    // Duplicate validation
    const duplicate = products.some(
      (product) =>
        product.id !== editId &&
        product.name.trim().toLowerCase() === productName.toLowerCase(),
    );

    if (duplicate) {
      setFormError("This product name already exists.");
      return;
    }

    const productData = {
      name: productName,
      category: categoryName,
      price,
      stock,
      description: form.description.trim(),
      image: form.image || FALLBACK_IMAGE,
    };

    setSaving(true);

    try {
      let updatedProducts: Product[];

      if (editId !== null) {
        updatedProducts = products.map((product) =>
          product.id === editId
            ? {
                ...product,
                ...productData,
              }
            : product,
        );
      } else {
        const newProduct: Product = {
          id: getNextProductId(products),
          ...productData,
        };

        updatedProducts = [...products, newProduct];
      }

      const saved = saveProducts(updatedProducts);

      if (!saved) {
        setFormError(
          "Unable to save product. Your browser storage may be full.",
        );
        return;
      }

      setProducts(updatedProducts);

      setForm(emptyForm);
      setEditId(null);
      setShowForm(false);
      setFormError("");
    } catch (error) {
      console.error("Product save error:", error);
      setFormError("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  // Delete product
  const handleDelete = () => {
    if (deleteId === null) return;

    const updatedProducts = products.filter(
      (product) => product.id !== deleteId,
    );

    const saved = saveProducts(updatedProducts);

    if (saved) {
      setProducts(updatedProducts);
      setDeleteId(null);
    }
  };

  // Format price
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US").format(price) + " MMK";
  };

  return (
    <div className="min-h-screen bg-[#f7f6fa] p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Products</h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage your store products and inventory
          </p>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#8271a5] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#70608f]"
        >
          <Plus size={18} />
          Add Product
        </button>
      </div>

      {/* Statistics */}
      <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Products</p>

              <h2 className="mt-2 text-2xl font-bold text-gray-800">
                {totalProducts}
              </h2>
            </div>

            <div className="rounded-xl bg-purple-50 p-3 text-[#8271a5]">
              <Package size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Stock</p>

              <h2 className="mt-2 text-2xl font-bold text-gray-800">
                {totalStock}
              </h2>
            </div>

            <div className="rounded-xl bg-teal-50 p-3 text-teal-600">
              <Boxes size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Low Stock Items</p>

              <h2 className="mt-2 text-2xl font-bold text-gray-800">
                {lowStock}
              </h2>
            </div>

            <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
              <Package size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Search and Categories */}
      <div className="mb-5 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search product, ID or category..."
              className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#8271a5] focus:ring-2 focus:ring-purple-100"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {["All", ...allCategories].map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  selectedCategory === category
                    ? "bg-[#8271a5] text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-purple-50 hover:text-[#8271a5]"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Product Table */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <div>
            <h2 className="font-semibold text-gray-800">Product List</h2>

            <p className="mt-1 text-xs text-gray-500">
              {filteredProducts.length} products found
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-gray-50">
              <tr className="text-xs uppercase tracking-wider text-gray-500">
                <th className="px-5 py-4">ID</th>
                <th className="px-5 py-4">Image</th>
                <th className="px-5 py-4">Product Name</th>
                <th className="px-5 py-4">Category</th>
                <th className="px-5 py-4">Price</th>
                <th className="px-5 py-4">Stock</th>
                <th className="px-5 py-4">Description</th>
                <th className="px-5 py-4 text-center">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-12 text-center text-sm text-gray-400"
                  >
                    No products found.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => (
                  <tr key={product.id} className="transition hover:bg-gray-50">
                    <td className="px-5 py-4 text-sm text-gray-500">
                      #{product.id}
                    </td>

                    <td className="px-5 py-4">
                      <img
                        src={product.image || FALLBACK_IMAGE}
                        alt={product.name}
                        className="h-12 w-12 rounded-xl border border-gray-100 bg-gray-50 object-cover"
                      />
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-gray-800">
                        {product.name}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-full bg-purple-50 px-3 py-1 text-xs font-medium text-[#8271a5]">
                        {product.category}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-sm font-medium text-gray-700">
                      {formatPrice(product.price)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          product.stock <= 5
                            ? "bg-red-50 text-red-600"
                            : "bg-green-50 text-green-600"
                        }`}
                      >
                        {product.stock}
                      </span>
                    </td>

                    <td className="max-w-[200px] truncate px-5 py-4 text-sm text-gray-500">
                      {product.description || "-"}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleEdit(product)}
                          title="Edit product"
                          className="rounded-lg p-2 text-[#8271a5] transition hover:bg-purple-50"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() => setDeleteId(product.id)}
                          title="Delete product"
                          className="rounded-lg p-2 text-red-500 transition hover:bg-red-50"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
          <div className="my-auto w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-gray-800">
                  {editId !== null ? "Edit Product" : "Add New Product"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Enter product information below
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseForm}
                className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6">
              {formError && (
                <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {/* Product Name */}
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Product Name *
                  </label>

                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter product name"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#8271a5] focus:ring-2 focus:ring-purple-100"
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Category *
                  </label>

                  <select
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#8271a5] focus:ring-2 focus:ring-purple-100"
                  >
                    {allCategories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Price */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Price (MMK) *
                  </label>

                  <input
                    type="number"
                    name="price"
                    min="0"
                    step="any"
                    value={form.price}
                    onChange={handleChange}
                    placeholder="Enter price"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#8271a5] focus:ring-2 focus:ring-purple-100"
                  />
                </div>

                {/* Stock */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Stock Quantity *
                  </label>

                  <input
                    type="number"
                    name="stock"
                    min="0"
                    step="1"
                    value={form.stock}
                    onChange={handleChange}
                    placeholder="Enter stock quantity"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#8271a5] focus:ring-2 focus:ring-purple-100"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Description
                  </label>

                  <textarea
                    name="description"
                    rows={3}
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Enter product description"
                    className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#8271a5] focus:ring-2 focus:ring-purple-100"
                  />
                </div>

                {/* Product Image */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Product Image
                  </label>

                  <div className="rounded-xl border border-dashed border-gray-300 p-4">
                    {form.image ? (
                      <div className="relative">
                        <img
                          src={form.image}
                          alt="Product preview"
                          className="h-32 w-full rounded-lg object-contain"
                        />

                        <button
                          type="button"
                          onClick={handleRemoveImage}
                          className="absolute right-2 top-2 rounded-full bg-red-500 p-2 text-white hover:bg-red-600"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ) : (
                      <div className="flex h-32 flex-col items-center justify-center text-gray-400">
                        <ImagePlus size={30} />

                        <p className="mt-2 text-xs">No image selected</p>
                      </div>
                    )}

                    <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-purple-50 px-3 py-2 text-sm font-medium text-[#8271a5] transition hover:bg-purple-100">
                      <Upload size={16} />
                      Upload Image
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>

                    <p className="mt-2 text-center text-xs text-gray-400">
                      PNG, JPG or WEBP (Maximum 1MB)
                    </p>
                  </div>
                </div>
              </div>

              {/* Form Buttons */}
              <div className="mt-7 flex flex-col-reverse justify-end gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={handleCloseForm}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#8271a5] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#70608f] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : editId !== null
                      ? "Update Product"
                      : "Save Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <DeleteConfirmation
        open={deleteId !== null}
        itemName="this product"
        onCancel={() => setDeleteId(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
