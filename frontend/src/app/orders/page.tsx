"use client";

import { useEffect, useState } from "react";
import DeleteConfirmation from "@/components/dialogs/delete-confirmation";

import {
  getOrders,
  addOrder,
  updateOrder,
  deleteOrder,
} from "../../services/orders/order.service";

import type { Order } from "../../services/orders/order.types";

// Today's date
function getTodayDate(): string {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

const emptyForm = {
  customerName: "",
  productName: "",
  quantity: "1",
  unitPrice: "",
  orderDate: getTodayDate(),
  paymentMethod: "Cash" as Order["paymentMethod"],
  status: "Pending" as Order["status"],
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formError, setFormError] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [formData, setFormData] = useState(emptyForm);

  // Load orders
  useEffect(() => {
    const loadOrders = () => {
      setOrders(getOrders());
    };

    loadOrders();

    window.addEventListener("ordersUpdated", loadOrders);

    return () => {
      window.removeEventListener("ordersUpdated", loadOrders);
    };
  }, []);

  // Calculate total
  const quantity = Number(formData.quantity) || 0;
  const unitPrice = Number(formData.unitPrice) || 0;
  const totalPrice = quantity * unitPrice;

  // Open Add Form
  function openAddForm() {
    setEditingId(null);
    setFormData({
      ...emptyForm,
      orderDate: getTodayDate(),
    });
    setFormError("");
    setShowForm(true);
  }

  // Open Edit Form
  function openEditForm(order: Order) {
    setEditingId(order.id);

    const price =
      order.unitPrice ??
      (order.quantity > 0 ? order.totalPrice / order.quantity : 0);

    setFormData({
      customerName: order.customerName,
      productName: order.productName,
      quantity: String(order.quantity),
      unitPrice: String(price),
      orderDate: order.orderDate,
      paymentMethod: order.paymentMethod,
      status: order.status,
    });

    setFormError("");
    setShowForm(true);
  }

  // Close Form
  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setFormError("");
  }

  // Handle input changes
  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) {
    const { name, value } = e.target;

    if (name === "quantity" || name === "unitPrice") {
      if (!/^\d*$/.test(value)) return;

      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));

      setFormError("");
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setFormError("");
  }

  // Save Order
  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const customerName = formData.customerName.trim();
    const productName = formData.productName.trim();

    const quantityValue = Number(formData.quantity);
    const unitPriceValue = Number(formData.unitPrice);

    const today = getTodayDate();

    // Customer validation
    if (!customerName) {
      setFormError("Please enter customer name.");
      return;
    }

    // Product validation
    if (!productName) {
      setFormError("Please enter product name.");
      return;
    }

    // Quantity validation
    if (
      !formData.quantity.trim() ||
      !Number.isInteger(quantityValue) ||
      quantityValue < 1
    ) {
      setFormError("Quantity must be a whole number greater than 0.");
      return;
    }

    // Price validation
    if (
      !formData.unitPrice.trim() ||
      !Number.isFinite(unitPriceValue) ||
      unitPriceValue <= 0
    ) {
      setFormError("Please enter a valid price greater than 0.");
      return;
    }

    // Date validation only for new orders
    if (!editingId && formData.orderDate < today) {
      setFormError("New order date cannot be earlier than today.");
      return;
    }

    const calculatedTotal = quantityValue * unitPriceValue;

    const orderData = {
      customerName,
      productName,
      quantity: quantityValue,
      unitPrice: unitPriceValue,
      totalPrice: calculatedTotal,
      orderDate: formData.orderDate,
      paymentMethod: formData.paymentMethod,
      status: formData.status,
    };

    if (editingId) {
      const updatedOrder: Order = {
        id: editingId,
        ...orderData,
      };

      setOrders(updateOrder(updatedOrder));
    } else {
      const newOrder: Order = {
        id: `ORD-${Date.now()}`,
        ...orderData,
      };

      setOrders(addOrder(newOrder));
    }

    closeForm();
  }

  // Delete Order
  function handleDelete() {
    if (!deleteId) return;

    setOrders(deleteOrder(deleteId));
    setDeleteId(null);
  }

  // Search and Filter
  const filteredOrders = orders.filter((order) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      order.id.toLowerCase().includes(searchText) ||
      order.customerName.toLowerCase().includes(searchText) ||
      order.productName.toLowerCase().includes(searchText);

    const matchesStatus =
      filterStatus === "All" || order.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  // Summary
  const totalOrders = orders.length;

  const pendingOrders = orders.filter(
    (order) => order.status === "Pending",
  ).length;

  const completedOrders = orders.filter(
    (order) => order.status === "Completed",
  ).length;

  const totalRevenue = orders
    .filter((order) => order.status === "Completed")
    .reduce((total, order) => total + order.totalPrice, 0);

  return (
    <div className="space-y-6 p-2 text-gray-800">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-bold">Order Management</h1>
            <p className="mt-1 text-gray-500">
              Manage customer orders and payments.
            </p>
          </div>

          <button
            type="button"
            onClick={openAddForm}
            className="rounded-lg bg-[#8271a5] px-5 py-3 font-medium text-white transition hover:bg-[#70608f]"
          >
            + Add New Order
          </button>
        </div>

        {/* Summary Cards */}
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Total Orders</p>
            <h2 className="mt-2 text-2xl font-bold">{totalOrders}</h2>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Pending Orders</p>
            <h2 className="mt-2 text-2xl font-bold text-yellow-600">
              {pendingOrders}
            </h2>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Completed Orders</p>
            <h2 className="mt-2 text-2xl font-bold text-green-600">
              {completedOrders}
            </h2>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Completed Revenue</p>
            <h2 className="mt-2 text-2xl font-bold">
              {totalRevenue.toLocaleString()} MMK
            </h2>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="mb-5 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            placeholder="Search by Order ID, Customer or Product..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-[#8271a5]"
          />

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-[#8271a5]"
          >
            <option value="All">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        {/* Order Table */}
        <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
          <table className="w-full min-w-[1000px] text-left">
            <thead className="bg-gray-50">
              <tr>
                <th className="p-4">Order ID</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Product</th>
                <th className="p-4">Quantity</th>
                <th className="p-4">Unit Price</th>
                <th className="p-4">Total Price</th>
                <th className="p-4">Date</th>
                <th className="p-4">Payment</th>
                <th className="p-4">Status</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={10} className="p-8 text-center text-gray-500">
                    No orders found.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="border-t transition hover:bg-gray-50"
                  >
                    <td className="p-4 font-medium">{order.id}</td>
                    <td className="p-4">{order.customerName}</td>
                    <td className="p-4">{order.productName}</td>
                    <td className="p-4">{order.quantity}</td>

                    <td className="p-4">
                      {(order.unitPrice ?? 0).toLocaleString()} MMK
                    </td>

                    <td className="p-4 font-medium">
                      {order.totalPrice.toLocaleString()} MMK
                    </td>

                    <td className="p-4">{order.orderDate}</td>
                    <td className="p-4">{order.paymentMethod}</td>

                    <td className="p-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          order.status === "Pending"
                            ? "bg-yellow-100 text-yellow-700"
                            : order.status === "Completed"
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>

                    <td className="p-4">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => openEditForm(order)}
                          className="rounded bg-[#eee9f8] px-3 py-1 text-[#8271a5] hover:bg-[#ded5ef]"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => setDeleteId(order.id)}
                          className="rounded bg-red-100 px-3 py-1 text-red-700 hover:bg-red-200"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Add / Edit Modal */}
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-xl font-bold">
                  {editingId ? "Edit Order" : "Add New Order"}
                </h2>

                <button
                  type="button"
                  onClick={closeForm}
                  className="text-2xl text-gray-500 hover:text-gray-800"
                >
                  &times;
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {formError && (
                  <p
                    role="alert"
                    className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
                  >
                    {formError}
                  </p>
                )}

                {/* Customer Name */}
                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Customer Name
                  </label>

                  <input
                    type="text"
                    name="customerName"
                    value={formData.customerName}
                    onChange={handleChange}
                    placeholder="Enter customer name"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#8271a5]"
                  />
                </div>

                {/* Product Name */}
                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Product Name
                  </label>

                  <input
                    type="text"
                    name="productName"
                    value={formData.productName}
                    onChange={handleChange}
                    placeholder="Enter product name"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#8271a5]"
                  />
                </div>

                {/* Quantity and Price */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {/* Quantity */}
                  <div>
                    <label className="mb-1 block text-sm font-medium">
                      Quantity
                    </label>

                    <input
                      type="text"
                      inputMode="numeric"
                      name="quantity"
                      value={formData.quantity}
                      onChange={handleChange}
                      placeholder="Enter quantity"
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#8271a5]"
                    />
                  </div>

                  {/* Editable Unit Price */}
                  <div>
                    <label className="mb-1 block text-sm font-medium">
                      Price (MMK)
                    </label>

                    <input
                      type="text"
                      inputMode="numeric"
                      name="unitPrice"
                      value={formData.unitPrice}
                      onChange={handleChange}
                      placeholder="Enter price (MMK)"
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#8271a5]"
                    />
                  </div>
                </div>

                {/* Total Amount */}
                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Total Amount (MMK)
                  </label>

                  <input
                    type="text"
                    value={totalPrice.toLocaleString()}
                    readOnly
                    className="w-full rounded-lg border border-gray-300 bg-gray-100 px-3 py-2 font-semibold text-gray-700"
                  />
                </div>

                {/* Order Date */}
                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Order Date
                  </label>

                  <input
                    type="date"
                    name="orderDate"
                    value={formData.orderDate}
                    min={editingId ? undefined : getTodayDate()}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#8271a5]"
                  />
                </div>

                {/* Payment Method */}
                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Payment Method
                  </label>

                  <select
                    name="paymentMethod"
                    value={formData.paymentMethod}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#8271a5]"
                  >
                    <option value="Cash">Cash</option>
                    <option value="KPay">KPay</option>
                    <option value="WavePay">WavePay</option>
                  </select>
                </div>

                {/* Order Status */}
                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Order Status
                  </label>

                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#8271a5]"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>

                {/* Buttons */}
                <div className="flex justify-end gap-3 pt-3">
                  <button
                    type="button"
                    onClick={closeForm}
                    className="rounded-lg border border-gray-300 px-5 py-2 hover:bg-gray-100"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="rounded-lg bg-[#8271a5] px-5 py-2 font-medium text-white hover:bg-[#70608f]"
                  >
                    {editingId ? "Update Order" : "Save Order"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Delete Confirmation */}
        <DeleteConfirmation
          open={deleteId !== null}
          itemName="this order"
          onCancel={() => setDeleteId(null)}
          onConfirm={handleDelete}
        />
      </div>
    </div>
  );
}
