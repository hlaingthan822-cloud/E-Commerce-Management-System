"use client";

import { useEffect, useState } from "react";
import type { FormEvent, ReactNode } from "react";

import DeleteConfirmation from "@/components/dialogs/delete-confirmation";

import {
  Search,
  Plus,
  Users,
  UserCheck,
  UserX,
  Edit,
  Trash2,
  X,
  Mail,
  Phone,
  MapPin,
  User,
} from "lucide-react";

import type {
  Customer,
  CustomerInput,
} from "@/services/customers/customer.types";

import {
  getCustomers,
  createCustomer,
  updateCustomer,
  deleteCustomer,
} from "@/services/customers/customer.service";

const emptyForm: CustomerInput = {
  name: "",
  email: "",
  phone: "",
  address: "",
  status: "Active",
};

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [form, setForm] = useState<CustomerInput>(emptyForm);
  const [formError, setFormError] = useState("");

  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Load customers and listen for storage updates
  useEffect(() => {
    const loadCustomers = () => {
      setCustomers(getCustomers());
    };

    loadCustomers();

    window.addEventListener("customersUpdated", loadCustomers);

    return () => {
      window.removeEventListener("customersUpdated", loadCustomers);
    };
  }, []);

  // Normalize phone number for duplicate checking
  const normalizePhone = (phone: string) => phone.replace(/[\s()+-]/g, "");

  // Search customers
  const filteredCustomers = customers.filter((customer) => {
    const keyword = search.trim().toLowerCase();

    return (
      customer.name.toLowerCase().includes(keyword) ||
      customer.email.toLowerCase().includes(keyword) ||
      customer.phone.toLowerCase().includes(keyword) ||
      customer.address.toLowerCase().includes(keyword)
    );
  });

  // Statistics
  const activeCount = customers.filter(
    (customer) => customer.status === "Active",
  ).length;

  const inactiveCount = customers.filter(
    (customer) => customer.status === "Inactive",
  ).length;

  // Open create modal
  const handleAdd = () => {
    setForm(emptyForm);
    setFormError("");
    setEditingId(null);
    setShowModal(true);
  };

  // Open edit modal
  const handleEdit = (customer: Customer) => {
    setFormError("");
    setEditingId(customer.id);

    setForm({
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      address: customer.address,
      status: customer.status,
    });

    setShowModal(true);
  };

  // Close modal
  const closeModal = () => {
    setShowModal(false);
    setForm(emptyForm);
    setFormError("");
    setEditingId(null);
  };

  // Update form fields
  const handleFieldChange = (field: keyof CustomerInput, value: string) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));

    if (formError) {
      setFormError("");
    }
  };

  // Save customer
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();
    const phone = form.phone.trim();
    const address = form.address.trim();

    const digits = normalizePhone(phone);

    // Name validation
    if (!name) {
      setFormError("Customer name is required.");
      return;
    }

    if (name.length < 2) {
      setFormError("Customer name must be at least 2 characters.");
      return;
    }

    // Email validation
    if (!email) {
      setFormError("Email address is required.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
      setFormError("Please enter a valid email address.");
      return;
    }

    // Phone validation
    if (!phone) {
      setFormError("Phone number is required.");
      return;
    }

    if (!/^\d{7,15}$/.test(digits)) {
      setFormError("Please enter a valid phone number (7–15 digits).");
      return;
    }

    // Duplicate email validation
    const duplicateEmail = customers.some(
      (customer) =>
        customer.id !== editingId &&
        customer.email.trim().toLowerCase() === email,
    );

    if (duplicateEmail) {
      setFormError("This email address is already registered.");
      return;
    }

    // Duplicate phone validation
    const duplicatePhone = customers.some(
      (customer) =>
        customer.id !== editingId && normalizePhone(customer.phone) === digits,
    );

    if (duplicatePhone) {
      setFormError("This phone number is already registered.");
      return;
    }

    const cleanForm: CustomerInput = {
      name,
      email,
      phone,
      address,
      status: form.status,
    };

    if (editingId) {
      const updatedCustomers = updateCustomer(editingId, cleanForm);

      setCustomers(updatedCustomers);
    } else {
      createCustomer(cleanForm);
      setCustomers(getCustomers());
    }

    closeModal();
  };

  // Delete customer
  const handleDelete = () => {
    if (!deleteId) return;

    const updatedCustomers = deleteCustomer(deleteId);

    setCustomers(updatedCustomers);
    setDeleteId(null);
  };

  return (
    <div className="space-y-7">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Customers</h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage your store customers and their information.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#8271a5] px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-[#70608f]"
        >
          <Plus size={18} />
          Add Customer
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <StatCard
          title="Total Customers"
          value={customers.length}
          icon={<Users size={22} />}
          color="bg-[#eee9f8] text-[#8271a5]"
        />

        <StatCard
          title="Active Customers"
          value={activeCount}
          icon={<UserCheck size={22} />}
          color="bg-emerald-100 text-emerald-600"
        />

        <StatCard
          title="Inactive Customers"
          value={inactiveCount}
          icon={<UserX size={22} />}
          color="bg-pink-100 text-pink-600"
        />
      </div>

      {/* Customer Table */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        {/* Table Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-gray-900">Customer List</h2>

            <p className="mt-1 text-xs text-gray-400">
              {filteredCustomers.length} customers found
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 sm:w-72">
            <Search size={17} className="text-gray-400" />

            <input
              type="text"
              placeholder="Search customers..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-sm outline-none"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-gray-50 text-xs uppercase text-gray-400">
              <tr>
                <th className="px-6 py-4 font-semibold">Customer</th>

                <th className="px-6 py-4 font-semibold">Phone</th>

                <th className="px-6 py-4 font-semibold">Address</th>

                <th className="px-6 py-4 font-semibold">Status</th>

                <th className="px-6 py-4 font-semibold">Joined Date</th>

                <th className="px-6 py-4 text-center font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredCustomers.map((customer) => (
                <tr key={customer.id} className="transition hover:bg-gray-50">
                  {/* Customer Information */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eee9f8] font-bold text-[#8271a5]">
                        {customer.name.charAt(0).toUpperCase()}
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-gray-800">
                          {customer.name}
                        </p>

                        <p className="text-xs text-gray-400">
                          {customer.email}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Phone */}
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {customer.phone}
                  </td>

                  {/* Address */}
                  <td className="max-w-[180px] truncate px-6 py-4 text-sm text-gray-600">
                    {customer.address || "-"}
                  </td>

                  {/* Status */}
                  <td className="px-6 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        customer.status === "Active"
                          ? "bg-emerald-50 text-emerald-600"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {customer.status}
                    </span>
                  </td>

                  {/* Joined Date */}
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {new Date(customer.createdAt).toLocaleDateString()}
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4">
                    <div className="flex justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleEdit(customer)}
                        title="Edit customer"
                        className="rounded-lg p-2 text-[#8271a5] transition hover:bg-[#eee9f8]"
                      >
                        <Edit size={17} />
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeleteId(customer.id)}
                        title="Delete customer"
                        className="rounded-lg p-2 text-red-500 transition hover:bg-red-50"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {/* Empty State */}
              {filteredCustomers.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-16 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#eee9f8] text-[#8271a5]">
                      <Users size={25} />
                    </div>

                    <h3 className="mt-4 font-semibold text-gray-800">
                      {search ? "No customers found" : "No customers yet"}
                    </h3>

                    <p className="mt-1 text-sm text-gray-400">
                      {search
                        ? "Try searching with another keyword."
                        : "Add your first customer to get started."}
                    </p>

                    {!search && (
                      <button
                        type="button"
                        onClick={handleAdd}
                        className="mt-4 text-sm font-semibold text-[#8271a5] hover:underline"
                      >
                        + Add Customer
                      </button>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  {editingId ? "Edit Customer" : "Add New Customer"}
                </h2>

                <p className="mt-1 text-xs text-gray-400">
                  Enter customer information below.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              {formError && (
                <p
                  role="alert"
                  className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
                >
                  {formError}
                </p>
              )}

              {/* Full Name */}
              <FormField label="Full Name" icon={<User size={17} />}>
                <input
                  type="text"
                  placeholder="Enter customer name"
                  value={form.name}
                  onChange={(e) => handleFieldChange("name", e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#8271a5] focus:ring-2 focus:ring-[#8271a5]/10"
                />
              </FormField>

              {/* Email */}
              <FormField label="Email Address" icon={<Mail size={17} />}>
                <input
                  type="text"
                  inputMode="email"
                  placeholder="example@email.com"
                  value={form.email}
                  onChange={(e) => handleFieldChange("email", e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#8271a5] focus:ring-2 focus:ring-[#8271a5]/10"
                />
              </FormField>

              {/* Phone */}
              <FormField label="Phone Number" icon={<Phone size={17} />}>
                <input
                  type="tel"
                  placeholder="Enter phone number"
                  value={form.phone}
                  onChange={(e) => handleFieldChange("phone", e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#8271a5] focus:ring-2 focus:ring-[#8271a5]/10"
                />
              </FormField>

              {/* Address */}
              <FormField label="Address" icon={<MapPin size={17} />}>
                <textarea
                  rows={3}
                  placeholder="Enter customer address"
                  value={form.address}
                  onChange={(e) => handleFieldChange("address", e.target.value)}
                  className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#8271a5] focus:ring-2 focus:ring-[#8271a5]/10"
                />
              </FormField>

              {/* Customer Status */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Customer Status
                </label>

                <select
                  value={form.status}
                  onChange={(e) => handleFieldChange("status", e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#8271a5] focus:ring-2 focus:ring-[#8271a5]/10"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              {/* Modal Buttons */}
              <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-xl bg-[#8271a5] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#70608f]"
                >
                  {editingId ? "Update Customer" : "Save Customer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <DeleteConfirmation
        open={deleteId !== null}
        itemName="this customer"
        onCancel={() => setDeleteId(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}

// Statistics Card
function StatCard({
  title,
  value,
  icon,
  color,
}: {
  title: string;
  value: number;
  icon: ReactNode;
  color: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div>
        <p className="text-sm text-gray-500">{title}</p>
        <h3 className="mt-2 text-2xl font-bold text-gray-900">{value}</h3>
      </div>

      <div
        className={`flex h-12 w-12 items-center justify-center rounded-xl ${color}`}
      >
        {icon}
      </div>
    </div>
  );
}

// Form Field
function FormField({
  label,
  icon,
  children,
}: {
  label: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <div>
      <label className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700">
        <span className="text-gray-400">{icon}</span>
        {label}
      </label>

      {children}
    </div>
  );
}
