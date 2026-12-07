"use client";

import { useEffect, useState } from "react";
import {
  getOrders,
  addOrder,
  updateOrder,
  deleteOrder,
} from "../../services/orderService";
import { Order } from "../../types/order";

// Get today's date in local timezone
function getTodayDate() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    customerName: "",
    productName: "",
    quantity: 1,
    unitPrice: 0,
    totalPrice: 0,
    orderDate: getTodayDate(),
    paymentMethod: "Cash" as Order["paymentMethod"],
    status: "Pending" as Order["status"],
  });

  // Load orders from localStorage
  useEffect(() => {
    setOrders(getOrders());
  }, []);

  // Open form for new order
  function openAddForm() {
    setEditingId(null);

    setFormData({
      customerName: "",
      productName: "",
      quantity: 1,
      unitPrice: 0,
      totalPrice: 0,
      orderDate: getTodayDate(),
      paymentMethod: "Cash",
      status: "Pending",
    });

    setShowForm(true);
  }

  // Open form for editing
  function openEditForm(order: Order) {
    setEditingId(order.id);

    const unitPrice =
      order.unitPrice ??
      (order.quantity > 0 ? order.totalPrice / order.quantity : 0);

    setFormData({
      customerName: order.customerName,
      productName: order.productName,
      quantity: order.quantity,
      unitPrice,
      totalPrice: order.quantity * unitPrice,
      orderDate: order.orderDate,
      paymentMethod: order.paymentMethod,
      status: order.status,
    });

    setShowForm(true);
  }

  // Handle input changes
  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) {
    const { name, value } = e.target;

    if (name === "quantity") {
      const quantity = Number(value);

      setFormData((prev) => ({
        ...prev,
        quantity,
        totalPrice: quantity * prev.unitPrice,
      }));

      return;
    }

    if (name === "unitPrice") {
      const unitPrice = Number(value);

      setFormData((prev) => ({
        ...prev,
        unitPrice,
        totalPrice: prev.quantity * unitPrice,
      }));

      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  // Save order
  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const today = getTodayDate();
    const totalPrice = formData.quantity * formData.unitPrice;

    if (
      !formData.customerName.trim() ||
      !formData.productName.trim() ||
      formData.quantity < 1 ||
      !Number.isInteger(formData.quantity) ||
      formData.unitPrice <= 0
    ) {
      alert("Please enter valid order information.");
      return;
    }

    // Prevent past dates
    if (formData.orderDate < today) {
      alert("Order Date cannot be earlier than today.");
      return;
    }

    const orderData = {
      ...formData,
      totalPrice,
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

    setShowForm(false);
  }

  // Remove order
  function handleDelete(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this order?",
    );

    if (confirmed) {
      setOrders(deleteOrder(id));
    }
  }

  // Search and filter
  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.id.toLowerCase().includes(search.toLowerCase()) ||
      order.customerName.toLowerCase().includes(search.toLowerCase()) ||
      order.productName.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      filterStatus === "All" || order.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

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
    <main className="min-h-screen bg-gray-100 p-6 text-gray-800">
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
            onClick={openAddForm}
            className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700"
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
            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
          />

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-4 py-3"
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
                  <tr key={order.id} className="border-t hover:bg-gray-50">
                    <td className="p-4 font-medium">{order.id}</td>
                    <td className="p-4">{order.customerName}</td>
                    <td className="p-4">{order.productName}</td>
                    <td className="p-4">{order.quantity}</td>
                    <td className="p-4">
                      {(order.unitPrice ?? 0).toLocaleString()} MMK
                    </td>
                    <td className="p-4">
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
                          onClick={() => openEditForm(order)}
                          className="rounded bg-blue-100 px-3 py-1 text-blue-700 hover:bg-blue-200"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => handleDelete(order.id)}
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

        {/* Add / Edit Form */}
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-xl font-bold">
                  {editingId ? "Edit Order" : "Add New Order"}
                </h2>

                <button
                  onClick={() => setShowForm(false)}
                  className="text-2xl text-gray-500 hover:text-gray-800"
                >
                  &times;
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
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
                    required
                    className="w-full rounded-lg border border-gray-300 px-3 py-2"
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
                    required
                    className="w-full rounded-lg border border-gray-300 px-3 py-2"
                  />
                </div>

                {/* Quantity */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1 block text-sm font-medium">
                      Quantity
                    </label>
                    <input
                      type="number"
                      name="quantity"
                      min="1"
                      step="1"
                      value={formData.quantity}
                      onChange={handleChange}
                      required
                      className="w-full rounded-lg border border-gray-300 px-3 py-2"
                    />
                  </div>

                  {/* Unit Price */}
                  <div>
                    <label className="mb-1 block text-sm font-medium">
                      Unit Price (MMK)
                    </label>
                    <input
                      type="number"
                      name="unitPrice"
                      min="1"
                      value={formData.unitPrice}
                      onChange={handleChange}
                      required
                      className="w-full rounded-lg border border-gray-300 px-3 py-2"
                    />
                  </div>

                  {/* Total Amount */}
                  <div className="col-span-2">
                    <label className="mb-1 block text-sm font-medium">
                      Total Amount (MMK)
                    </label>
                    <input
                      type="number"
                      value={formData.totalPrice}
                      readOnly
                      className="w-full rounded-lg border border-gray-300 bg-gray-100 px-3 py-2 font-semibold"
                    />
                  </div>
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
                    min={getTodayDate()}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-gray-300 px-3 py-2"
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
                    className="w-full rounded-lg border border-gray-300 px-3 py-2"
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
                    className="w-full rounded-lg border border-gray-300 px-3 py-2"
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
                    onClick={() => setShowForm(false)}
                    className="rounded-lg border border-gray-300 px-5 py-2 hover:bg-gray-100"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
                  >
                    {editingId ? "Update Order" : "Save Order"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
