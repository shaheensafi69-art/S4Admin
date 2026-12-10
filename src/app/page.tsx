"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Package,
  Tag,
  Truck,
  Ticket,
  Boxes,
  Mail,
  MessageSquare,
  RefreshCw,
  ExternalLink,
  Search,
  CheckCircle2,
  Clock,
  Send,
  ShieldCheck,
  AlertCircle,
  Menu,
  X,
  Sparkles,
  ChevronRight,
  TrendingUp,
  Inbox,
  User,
  PhoneCall,
  MapPin,
  Trash2,
  ToggleLeft,
  ToggleRight,
  Check,
} from "lucide-react";
import { StoreSettings } from "@/lib/storeSettings";

interface Order {
  id: string;
  customer_name: string;
  phone: string;
  email: string | null;
  address: string | null;
  product: string;
  quantity: number;
  total_price: string;
  status: "pending" | "confirmed" | "dispatched" | "delivered" | "cancelled";
  notes: string | null;
  created_at: string;
}

interface Inquiry {
  id: string;
  name: string;
  contact?: string;
  email?: string;
  phone?: string | null;
  category?: string;
  subject?: string;
  message: string;
  status?: string;
  created_at: string;
}

interface AdminStats {
  totalOrdersCount: number;
  totalUnitsSold: number;
  totalRevenueGBP: string;
  liveRemainingStock: number;
  initialStock: number;
  batchNumber: string;
  statusCounts: {
    pending: number;
    confirmed: number;
    dispatched: number;
    delivered: number;
    cancelled?: number;
  };
}

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState<
    "orders" | "pricing" | "shipping" | "vouchers" | "inventory" | "smtp" | "inquiries"
  >("orders");

  const [orders, setOrders] = useState<Order[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Dispatch Modal State
  const [dispatchModalOpen, setDispatchModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [trackingNumber, setTrackingNumber] = useState("");
  const [selectedCourier, setSelectedCourier] = useState("Royal Mail Tracked 24");
  const [customDispatchNote, setCustomDispatchNote] = useState("");
  const [dispatchSending, setDispatchSending] = useState(false);

  // New Voucher Form
  const [newVoucher, setNewVoucher] = useState({
    code: "",
    discountPercent: 10,
    description: "",
    active: true,
  });

  // Toast Notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4500);
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const [ordersRes, inqRes, settingsRes] = await Promise.all([
        fetch("/api/admin/orders"),
        fetch("/api/admin/inquiries"),
        fetch("/api/admin/settings"),
      ]);

      const ordersData = await ordersRes.json();
      const inqData = await inqRes.json();
      const settingsData = await settingsRes.json();

      if (ordersData.success) {
        setOrders(ordersData.orders || []);
        setStats(ordersData.stats || null);
      }
      if (inqData.success) {
        setInquiries(inqData.inquiries || []);
      }
      if (settingsData.success) {
        setSettings(settingsData.settings);
      }
    } catch (e) {
      console.error("Admin fetch error:", e);
      showToast("Error synchronizing admin data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    setUpdatingId(orderId);
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, status: newStatus }),
      });
      const data = await res.json();
      if (data.success) {
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status: newStatus as Order["status"] } : o))
        );
        showToast(`Order #${orderId.slice(0, 6)} status updated to ${newStatus}.`);
      }
    } catch (e) {
      console.error("Failed to update status:", e);
      showToast("Failed to update order status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const generateTrackingNumber = (courierName: string) => {
    const randomDigits = Math.floor(10000000 + Math.random() * 90000000);
    if (courierName.includes("Royal Mail")) {
      return `RM${randomDigits}GB`;
    } else if (courierName.includes("DPD")) {
      return `DPD${randomDigits}UK`;
    } else if (courierName.includes("DHL")) {
      return `DHL${randomDigits}EXP`;
    }
    return `TRK${randomDigits}`;
  };

  const openDispatchModal = (order: Order) => {
    setSelectedOrder(order);
    const initialCourier = settings?.shipping.defaultCourier || "Royal Mail Tracked 24";
    setSelectedCourier(initialCourier);
    setTrackingNumber(generateTrackingNumber(initialCourier));
    setCustomDispatchNote("");
    setDispatchModalOpen(true);
  };

  const handleSendDispatch = async () => {
    if (!selectedOrder || !trackingNumber.trim()) return;

    setDispatchSending(true);
    try {
      const res = await fetch("/api/admin/email/dispatch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: selectedOrder.id,
          customerEmail: selectedOrder.email,
          customerName: selectedOrder.customer_name,
          trackingNumber: trackingNumber.trim(),
          courier: selectedCourier,
          itemsDescription: `${selectedOrder.quantity}x ${selectedOrder.product}`,
          shippingAddress: selectedOrder.address,
          customMessage: customDispatchNote.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (data.success) {
        showToast(`Consignment #${trackingNumber} dispatched & notified!`);
        setDispatchModalOpen(false);
        fetchData();
      } else {
        showToast(`Dispatch notice warning: ${data.error || "Check settings"}`);
      }
    } catch (err) {
      console.error("Error during dispatch send:", err);
      showToast("Failed to complete dispatch transmission.");
    } finally {
      setDispatchSending(false);
    }
  };

  const handleSaveStoreSettings = async (partialSettings: Partial<StoreSettings>) => {
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(partialSettings),
      });
      const data = await res.json();
      if (data.success) {
        setSettings(data.settings);
        showToast("Settings successfully saved to store engine.");
      }
    } catch (err) {
      console.error("Failed to save settings:", err);
      showToast("Failed to persist settings.");
    }
  };

  const handleAddVoucher = () => {
    if (!settings || !newVoucher.code.trim()) return;
    const cleanCode = newVoucher.code.trim().toUpperCase();
    const existing = settings.vouchers.find((v) => v.code === cleanCode);
    if (existing) {
      showToast(`Voucher ${cleanCode} already exists.`);
      return;
    }

    const updatedVouchers = [
      ...settings.vouchers,
      {
        code: cleanCode,
        discountPercent: Number(newVoucher.discountPercent) || 10,
        description: newVoucher.description.trim() || "Exclusive privilege code",
        active: newVoucher.active,
      },
    ];

    handleSaveStoreSettings({ vouchers: updatedVouchers });
    setNewVoucher({ code: "", discountPercent: 10, description: "", active: true });
  };

  const handleToggleVoucher = (code: string) => {
    if (!settings) return;
    const updated = settings.vouchers.map((v) =>
      v.code === code ? { ...v, active: !v.active } : v
    );
    handleSaveStoreSettings({ vouchers: updated });
  };

  const handleDeleteVoucher = (code: string) => {
    if (!settings) return;
    const updated = settings.vouchers.filter((v) => v.code !== code);
    handleSaveStoreSettings({ vouchers: updated });
  };

  const filteredOrders = orders.filter((order) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      (order.customer_name || "").toLowerCase().includes(q) ||
      (order.phone || "").includes(searchQuery) ||
      (order.email || "").toLowerCase().includes(q) ||
      (order.address || "").toLowerCase().includes(q) ||
      (order.notes || "").toLowerCase().includes(q) ||
      (order.id || "").toLowerCase().includes(q);

    const matchesStatus = statusFilter === "all" || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const navItems = [
    {
      id: "orders",
      label: "Orders & Dispatches",
      icon: Package,
      badge: orders.length > 0 ? `${orders.length}` : undefined,
      badgeColor: "bg-amber-500 text-black",
      section: "COMMERCE & FULFILLMENT",
    },
    {
      id: "inquiries",
      label: "Inquiries Desk",
      icon: MessageSquare,
      badge: inquiries.length > 0 ? `${inquiries.length}` : undefined,
      badgeColor: "bg-blue-500 text-white",
      section: "COMMERCE & FULFILLMENT",
    },
    {
      id: "pricing",
      label: "Product & Pricing Tiers",
      icon: Tag,
      section: "CATALOG & STOREFRONT",
    },
    {
      id: "vouchers",
      label: "Discount Vouchers",
      icon: Ticket,
      badge: settings?.vouchers ? `${settings.vouchers.length}` : undefined,
      badgeColor: "bg-slate-700 text-slate-200",
      section: "CATALOG & STOREFRONT",
    },
    {
      id: "shipping",
      label: "Shipping & Logistics",
      icon: Truck,
      section: "LOGISTICS & INFRASTRUCTURE",
    },
    {
      id: "inventory",
      label: "Inventory & Batches",
      icon: Boxes,
      badge: stats ? `${stats.liveRemainingStock}` : undefined,
      badgeColor: "bg-emerald-500 text-black",
      section: "LOGISTICS & INFRASTRUCTURE",
    },
    {
      id: "smtp",
      label: "Business Email (SMTP)",
      icon: Mail,
      section: "LOGISTICS & INFRASTRUCTURE",
    },
  ];

  const groupedNav = navItems.reduce((acc, item) => {
    if (!acc[item.section]) acc[item.section] = [];
    acc[item.section].push(item);
    return acc;
  }, {} as Record<string, typeof navItems>);

  return (
    <div className="min-h-screen bg-[#F6F7FA] text-slate-900 flex font-sans">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3.5 rounded-2xl shadow-2xl border border-slate-700 text-sm font-semibold flex items-center gap-3 animate-fadeIn">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Mobile Drawer Overlay */}
      {mobileSidebarOpen && (
        <div
          onClick={() => setMobileSidebarOpen(false)}
          className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-xs"
        />
      )}

      {/* ======================================================== */}
      {/* SIDEBAR NAVIGATION (Desktop permanent, Mobile drawer)    */}
      {/* ======================================================== */}
      <aside
        className={`fixed lg:sticky top-0 left-0 h-screen w-72 bg-[#0B0F19] text-slate-200 flex flex-col justify-between z-50 border-r border-slate-800 transition-transform duration-300 ease-in-out ${
          mobileSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Sidebar Header */}
        <div className="p-6 border-b border-slate-800/80">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center font-extrabold text-slate-950 text-base shadow-md shadow-amber-500/20">
                S4
              </div>
              <div>
                <h1 className="text-sm font-extrabold tracking-wider text-white uppercase font-sans">
                  S4 HEL LONDON
                </h1>
                <p className="text-[11px] font-medium text-amber-400/90 tracking-wide">
                  Master Atelier Console
                </p>
              </div>
            </div>
            <button
              onClick={() => setMobileSidebarOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Telemetry Status Badges */}
          <div className="mt-4 pt-3.5 border-t border-slate-800 flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-950/80 text-emerald-400 border border-emerald-800/60">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Supabase Live
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-blue-950/80 text-blue-400 border border-blue-800/60">
              Telegram Alerts
            </span>
          </div>
        </div>

        {/* Sidebar Nav Items */}
        <div className="flex-1 overflow-y-auto py-5 px-4 space-y-6">
          {Object.entries(groupedNav).map(([section, items]) => (
            <div key={section} className="space-y-1.5">
              <div className="px-3 text-[10px] font-extrabold tracking-wider text-slate-400 uppercase">
                {section}
              </div>
              <div className="space-y-1">
                {items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id as typeof activeTab);
                        setMobileSidebarOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                        isActive
                          ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20 font-bold"
                          : "text-slate-300 hover:text-white hover:bg-slate-800/60"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className={`w-4 h-4 ${isActive ? "text-slate-950" : "text-slate-400"}`} />
                        <span>{item.label}</span>
                      </div>
                      {item.badge && (
                        <span
                          className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full ${
                            isActive
                              ? "bg-slate-950 text-amber-400"
                              : item.badgeColor || "bg-slate-800 text-slate-300"
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Sidebar Footer Links */}
        <div className="p-4 border-t border-slate-800/80 bg-[#080B12] space-y-2">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2">
            Connected Services
          </div>
          <div className="grid grid-cols-2 gap-2">
            <a
              href="http://localhost:3000"
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-xs font-semibold text-slate-200 transition-colors"
            >
              <span>Storefront</span>
              <ExternalLink className="w-3 h-3 text-slate-400" />
            </a>
            <a
              href="http://localhost:3000/track"
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-xs font-semibold text-slate-200 transition-colors"
            >
              <span>Tracker</span>
              <ExternalLink className="w-3 h-3 text-slate-400" />
            </a>
          </div>
          <div className="pt-2 px-2 flex items-center justify-between text-[11px] text-slate-400">
            <span>Admin Localhost</span>
            <span className="font-mono font-bold text-amber-400">Port 3001</span>
          </div>
        </div>
      </aside>

      {/* ======================================================== */}
      {/* MAIN VIEWPORT CONTAINER                                 */}
      {/* ======================================================== */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen overflow-x-hidden">
        {/* Top Navbar Header */}
        <header className="bg-white border-b border-slate-200/80 sticky top-0 z-30 px-6 py-4 shadow-xs">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileSidebarOpen(true)}
                className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
                  {activeTab === "orders" && "Customer Orders & Instant Dispatch"}
                  {activeTab === "inquiries" && "Customer Inquiries Desk"}
                  {activeTab === "pricing" && "Product Pricing & Multi-Currency Rules"}
                  {activeTab === "vouchers" && "Promotional Discount Vouchers"}
                  {activeTab === "shipping" && "Courier Logistics & Rates"}
                  {activeTab === "inventory" && "Inventory & Formulation Batch Allocation"}
                  {activeTab === "smtp" && "Business Mailbox & SMTP Settings"}
                </h2>
                <p className="text-xs font-medium text-slate-500 hidden sm:block">
                  S4 HEL London Atelier • Centralized Executive Operations Engine
                </p>
              </div>
            </div>

            {/* Top Right Quick Controls */}
            <div className="flex items-center gap-3">
              <button
                onClick={fetchData}
                disabled={loading}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shadow-xs"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-amber-600" : ""}`} />
                <span>Sync Data</span>
              </button>

              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-600">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>London GMT {new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}</span>
              </div>
            </div>
          </div>
        </header>

        {/* Content Body */}
        <main className="p-6 sm:p-8 max-w-7xl w-full mx-auto space-y-8 flex-1">
          {/* ======================================================== */}
          {/* TOP METRIC CARDS ROW                                     */}
          {/* ======================================================== */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* Metric 1: Revenue */}
            <div className="admin-card p-6 border-l-4 border-l-amber-500">
              <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider mb-2">
                <span>Total Gross Revenue</span>
                <span className="text-amber-600 font-bold bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                  GBP Base
                </span>
              </div>
              <div className="text-3xl font-extrabold text-slate-900 tracking-tight">
                £{stats?.totalRevenueGBP || "0.00"}
              </div>
              <div className="mt-2 text-xs font-medium text-slate-500 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                <span>From {stats?.totalOrdersCount || 0} registered VIP orders</span>
              </div>
            </div>

            {/* Metric 2: Orders Processing */}
            <div className="admin-card p-6 border-l-4 border-l-blue-500">
              <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider mb-2">
                <span>Orders Status</span>
                <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
              </div>
              <div className="text-3xl font-extrabold text-slate-900 tracking-tight">
                {stats?.totalOrdersCount || 0}
              </div>
              <div className="mt-2 flex items-center gap-2 text-xs font-bold">
                <span className="text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md">
                  {stats?.statusCounts.pending || 0} Pending
                </span>
                <span className="text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md">
                  {stats?.statusCounts.dispatched || 0} Dispatched
                </span>
              </div>
            </div>

            {/* Metric 3: Live Stock */}
            <div className="admin-card p-6 border-l-4 border-l-emerald-500">
              <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider mb-2">
                <span>Remaining Stock</span>
                <span className="text-emerald-700 font-bold text-[11px]">
                  {stats?.batchNumber || "BATCH #04-CH"}
                </span>
              </div>
              <div className="text-3xl font-extrabold text-slate-900 tracking-tight">
                {stats?.liveRemainingStock || 120}{" "}
                <span className="text-sm font-semibold text-slate-400">/ 120 Units</span>
              </div>
              <div className="mt-2 text-xs font-medium text-slate-500">
                {stats?.totalUnitsSold || 0} units allocated to registered customers
              </div>
            </div>

            {/* Metric 4: Inquiries & Mailbox */}
            <div className="admin-card p-6 border-l-4 border-l-purple-500">
              <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider mb-2">
                <span>Concierge Inquiries</span>
                <span className="text-purple-700 font-bold text-[11px] bg-purple-50 px-2 py-0.5 rounded-md">
                  {settings?.smtp?.host ? "SMTP Active" : "Simulated/Test"}
                </span>
              </div>
              <div className="text-3xl font-extrabold text-slate-900 tracking-tight">
                {inquiries.length} <span className="text-sm font-semibold text-slate-400">Leads</span>
              </div>
              <div className="mt-2 text-xs font-medium text-slate-500 truncate">
                {settings?.store?.contactEmail || "concierge@s4beauty.co.uk"}
              </div>
            </div>
          </div>

          {/* ======================================================== */}
          {/* TAB 1: ORDERS & DISPATCHES                               */}
          {/* ======================================================== */}
          {activeTab === "orders" && (
            <div className="space-y-6">
              {/* Search & Filter Header */}
              <div className="admin-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
                  <div className="relative flex-1 max-w-lg">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search customer name, tracking, phone, address..."
                      className="admin-input w-full pl-10 pr-4 py-2.5 rounded-xl"
                    />
                  </div>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="admin-input px-3.5 py-2.5 rounded-xl font-semibold text-xs text-slate-700"
                  >
                    <option value="all">All Orders ({orders.length})</option>
                    <option value="pending">Pending ({stats?.statusCounts.pending || 0})</option>
                    <option value="confirmed">Confirmed ({stats?.statusCounts.confirmed || 0})</option>
                    <option value="dispatched">Dispatched ({stats?.statusCounts.dispatched || 0})</option>
                    <option value="delivered">Delivered ({stats?.statusCounts.delivered || 0})</option>
                  </select>
                </div>
                <div className="text-xs font-bold text-slate-500">
                  Showing <span className="text-slate-900">{filteredOrders.length}</span> of {orders.length} orders
                </div>
              </div>

              {/* Orders Table */}
              <div className="admin-card overflow-hidden">
                {filteredOrders.length === 0 ? (
                  <div className="py-20 text-center space-y-3">
                    <Inbox className="w-10 h-10 text-slate-300 mx-auto" />
                    <p className="text-base font-semibold text-slate-700">No customer orders found</p>
                    <p className="text-xs text-slate-400">
                      Orders placed on the storefront or via test checkout will appear here in real-time.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead className="bg-slate-50 border-b border-slate-200 text-xs font-extrabold text-slate-500 uppercase tracking-wider">
                        <tr>
                          <th className="py-4 px-5">Order / Customer</th>
                          <th className="py-4 px-5">Contact Details</th>
                          <th className="py-4 px-5">Delivery Destination</th>
                          <th className="py-4 px-5 text-center">Qty</th>
                          <th className="py-4 px-5">Total Price</th>
                          <th className="py-4 px-5">Status & Dispatch Action</th>
                          <th className="py-4 px-5">Registered Time</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-sm">
                        {filteredOrders.map((order) => {
                          const cleanPhone = (order.phone || "").replace(/[^0-9+]/g, "");
                          const isDispatched = order.status === "dispatched";
                          const hasTracking = order.notes?.includes("TRACKING:") || order.notes?.includes("RM");
                          const trackingMatch = order.notes?.match(/TRACKING:\s*([A-Z0-9]+)/);
                          const extractedTracking = trackingMatch ? trackingMatch[1] : null;

                          return (
                            <tr key={order.id} className="hover:bg-slate-50/70 transition-colors">
                              {/* Customer / Order */}
                              <td className="py-4 px-5 align-top">
                                <div className="font-extrabold text-slate-900 text-base">
                                  {order.customer_name || "VIP Client"}
                                </div>
                                <div className="text-xs font-mono font-bold text-slate-400 mt-0.5">
                                  #{order.id.slice(0, 8)}
                                </div>

                                {extractedTracking && (
                                  <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-50 border border-amber-200 text-xs font-mono font-extrabold text-amber-800">
                                    <span>🚚 {extractedTracking}</span>
                                    <a
                                      href={`http://localhost:3000/track?consignment=${extractedTracking}`}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="underline hover:text-amber-950 font-sans font-bold"
                                    >
                                      [Track]
                                    </a>
                                  </div>
                                )}
                              </td>

                              {/* Contact */}
                              <td className="py-4 px-5 align-top">
                                <div className="flex items-center gap-2">
                                  <span className="font-mono font-bold text-slate-900 text-sm">
                                    {order.phone}
                                  </span>
                                  {cleanPhone && (
                                    <a
                                      href={`https://wa.me/${cleanPhone}`}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="text-emerald-600 hover:text-emerald-700 font-bold text-xs bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200"
                                    >
                                      💬 WhatsApp
                                    </a>
                                  )}
                                </div>
                                {order.email && (
                                  <div className="text-xs font-medium text-slate-500 mt-1">
                                    {order.email}
                                  </div>
                                )}
                              </td>

                              {/* Delivery Address */}
                              <td className="py-4 px-5 align-top max-w-xs">
                                <p className="text-xs font-medium text-slate-700 leading-relaxed">
                                  {order.address || "—"}
                                </p>
                              </td>

                              {/* Qty */}
                              <td className="py-4 px-5 align-top text-center font-extrabold text-slate-900 text-base">
                                {order.quantity}x
                              </td>

                              {/* Total Price */}
                              <td className="py-4 px-5 align-top font-extrabold text-slate-900 text-base whitespace-nowrap">
                                {order.total_price}
                              </td>

                              {/* Status & Action */}
                              <td className="py-4 px-5 align-top">
                                <div className="flex flex-col gap-2 min-w-[150px]">
                                  <select
                                    value={order.status}
                                    disabled={updatingId === order.id}
                                    onChange={(e) => handleStatusChange(order.id, e.target.value)}
                                    className={`text-xs font-extrabold rounded-lg px-3 py-1.5 border-2 transition-all cursor-pointer ${
                                      order.status === "pending"
                                        ? "bg-amber-50 text-amber-900 border-amber-300"
                                        : order.status === "confirmed"
                                        ? "bg-blue-50 text-blue-900 border-blue-300"
                                        : order.status === "dispatched"
                                        ? "bg-purple-50 text-purple-900 border-purple-300"
                                        : order.status === "delivered"
                                        ? "bg-emerald-50 text-emerald-900 border-emerald-300"
                                        : "bg-slate-100 text-slate-700 border-slate-300"
                                    }`}
                                  >
                                    <option value="pending">⏳ Pending</option>
                                    <option value="confirmed">✅ Confirmed</option>
                                    <option value="dispatched">🚚 Dispatched</option>
                                    <option value="delivered">📦 Delivered</option>
                                    <option value="cancelled">❌ Cancelled</option>
                                  </select>

                                  <button
                                    onClick={() => openDispatchModal(order)}
                                    className={`w-full py-2 px-3 rounded-lg text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer ${
                                      isDispatched
                                        ? "bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300"
                                        : "bg-slate-900 hover:bg-slate-800 text-white"
                                    }`}
                                  >
                                    {isDispatched ? (
                                      <>
                                        <Mail className="w-3.5 h-3.5 text-emerald-700" />
                                        <span>Resend Dispatch Note</span>
                                      </>
                                    ) : (
                                      <>
                                        <Send className="w-3.5 h-3.5 text-amber-400" />
                                        <span>1-Click Dispatch & Email</span>
                                      </>
                                    )}
                                  </button>
                                </div>
                              </td>

                              {/* Time */}
                              <td className="py-4 px-5 align-top text-xs font-medium text-slate-400 whitespace-nowrap">
                                {new Date(order.created_at).toLocaleDateString("en-GB", {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 2: PRODUCT & PRICING TIERS                           */}
          {/* ======================================================== */}
          {activeTab === "pricing" && settings && (
            <div className="space-y-6">
              <div className="admin-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900">
                    Product Pricing & Multi-Currency Rules
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Configure live purchase tiers across British Pounds (GBP £), US Dollars (USD $), and Euros (EUR €).
                  </p>
                </div>
                <button
                  onClick={() => handleSaveStoreSettings({ pricing: settings.pricing })}
                  className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md transition-all cursor-pointer flex items-center gap-2"
                >
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>Save All Pricing Changes</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {(["single", "duo", "trio"] as const).map((tierKey) => {
                  const tier = settings.pricing[tierKey];
                  const label =
                    tierKey === "single"
                      ? "Single Reserve (1x 3ml)"
                      : tierKey === "duo"
                      ? "Duo Radiance (2x 3ml)"
                      : "Master Atelier Trio (3x 3ml)";
                  const badge =
                    tierKey === "single" ? "Introductory" : tierKey === "duo" ? "Popular • 10% Off" : "Best Value • 20% Off";

                  return (
                    <div key={tierKey} className="admin-card p-6 space-y-4">
                      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                        <h4 className="text-base font-extrabold text-slate-900">{label}</h4>
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200">
                          {badge}
                        </span>
                      </div>

                      <div className="space-y-3">
                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                            Price in GBP (£)
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            value={tier.priceGBP}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                pricing: {
                                  ...settings.pricing,
                                  [tierKey]: { ...tier, priceGBP: parseFloat(e.target.value) || 0 },
                                },
                              })
                            }
                            className="admin-input w-full px-3.5 py-2.5 rounded-xl font-bold text-base"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                              USD ($)
                            </label>
                            <input
                              type="number"
                              step="0.01"
                              value={tier.priceUSD}
                              onChange={(e) =>
                                setSettings({
                                  ...settings,
                                  pricing: {
                                    ...settings.pricing,
                                    [tierKey]: { ...tier, priceUSD: parseFloat(e.target.value) || 0 },
                                  },
                                })
                              }
                              className="admin-input w-full px-3.5 py-2 rounded-xl font-bold"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                              EUR (€)
                            </label>
                            <input
                              type="number"
                              step="0.01"
                              value={tier.priceEUR}
                              onChange={(e) =>
                                setSettings({
                                  ...settings,
                                  pricing: {
                                    ...settings.pricing,
                                    [tierKey]: { ...tier, priceEUR: parseFloat(e.target.value) || 0 },
                                  },
                                })
                              }
                              className="admin-input w-full px-3.5 py-2 rounded-xl font-bold"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                            Package Description
                          </label>
                          <textarea
                            rows={2}
                            value={tier.description}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                pricing: {
                                  ...settings.pricing,
                                  [tierKey]: { ...tier, description: e.target.value },
                                },
                              })
                            }
                            className="admin-input w-full px-3 py-2 rounded-xl text-xs font-medium resize-none"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 3: SHIPPING & COURIERS                               */}
          {/* ======================================================== */}
          {activeTab === "shipping" && settings && (
            <div className="space-y-6">
              <div className="admin-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900">
                    UK & International Courier Logistics
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Set complimentary shipping thresholds and live carrier rates for Royal Mail 24, DPD, and DHL Express.
                  </p>
                </div>
                <button
                  onClick={() => handleSaveStoreSettings({ shipping: settings.shipping })}
                  className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md transition-all cursor-pointer flex items-center gap-2"
                >
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>Save Shipping Rules</span>
                </button>
              </div>

              <div className="admin-card p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Free UK Delivery Threshold (£)
                  </label>
                  <p className="text-xs text-slate-400 mb-2">
                    Orders with subtotal at or above this value automatically receive complimentary Royal Mail Tracked 24.
                  </p>
                  <input
                    type="number"
                    step="0.01"
                    value={settings.shipping.freeShippingThreshold}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        shipping: { ...settings.shipping, freeShippingThreshold: parseFloat(e.target.value) || 0 },
                      })
                    }
                    className="admin-input w-full px-4 py-2.5 rounded-xl font-bold text-base"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    DHL Express International Delivery (£)
                  </label>
                  <p className="text-xs text-slate-400 mb-2">
                    Priority worldwide tracked dispatch for Europe, USA, and international clients.
                  </p>
                  <input
                    type="number"
                    step="0.01"
                    value={settings.shipping.dhlPrice}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        shipping: { ...settings.shipping, dhlPrice: parseFloat(e.target.value) || 0 },
                      })
                    }
                    className="admin-input w-full px-4 py-2.5 rounded-xl font-bold text-base"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Royal Mail Tracked 24 Standard Rate (£)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={settings.shipping.royalMailPrice}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        shipping: { ...settings.shipping, royalMailPrice: parseFloat(e.target.value) || 0 },
                      })
                    }
                    className="admin-input w-full px-4 py-2.5 rounded-xl font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    DPD Pre-12:00 Next Day Priority (£)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={settings.shipping.dpdPrice}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        shipping: { ...settings.shipping, dpdPrice: parseFloat(e.target.value) || 0 },
                      })
                    }
                    className="admin-input w-full px-4 py-2.5 rounded-xl font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Default Courier Network
                  </label>
                  <input
                    type="text"
                    value={settings.shipping.defaultCourier}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        shipping: { ...settings.shipping, defaultCourier: e.target.value },
                      })
                    }
                    className="admin-input w-full px-4 py-2.5 rounded-xl font-semibold text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Estimated UK Delivery Timeframe
                  </label>
                  <input
                    type="text"
                    value={settings.shipping.estimatedDaysUK}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        shipping: { ...settings.shipping, estimatedDaysUK: e.target.value },
                      })
                    }
                    className="admin-input w-full px-4 py-2.5 rounded-xl font-semibold text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 4: DISCOUNT VOUCHERS                                 */}
          {/* ======================================================== */}
          {activeTab === "vouchers" && settings && (
            <div className="space-y-6">
              {/* Add New Voucher Form */}
              <div className="admin-card p-6 space-y-4">
                <h3 className="text-lg font-extrabold text-slate-900">
                  Create Exclusive Salon & VIP Voucher
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                      Voucher Code
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. VIP25"
                      value={newVoucher.code}
                      onChange={(e) => setNewVoucher({ ...newVoucher, code: e.target.value.toUpperCase() })}
                      className="admin-input w-full px-3.5 py-2.5 rounded-xl font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                      Discount %
                    </label>
                    <input
                      type="number"
                      value={newVoucher.discountPercent}
                      onChange={(e) =>
                        setNewVoucher({ ...newVoucher, discountPercent: parseInt(e.target.value) || 0 })
                      }
                      className="admin-input w-full px-3.5 py-2.5 rounded-xl font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                      Client Description / Event
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Mayfair VIP Gala"
                      value={newVoucher.description}
                      onChange={(e) => setNewVoucher({ ...newVoucher, description: e.target.value })}
                      className="admin-input w-full px-3.5 py-2.5 rounded-xl font-medium"
                    />
                  </div>
                  <div className="flex items-end">
                    <button
                      onClick={handleAddVoucher}
                      className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
                    >
                      <span>+ Add Voucher Code</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Vouchers Table */}
              <div className="admin-card overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs font-extrabold text-slate-500 uppercase tracking-wider">
                    <tr>
                      <th className="py-4 px-5">Promo Code</th>
                      <th className="py-4 px-5">Discount</th>
                      <th className="py-4 px-5">Description</th>
                      <th className="py-4 px-5 text-center">Status</th>
                      <th className="py-4 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {settings.vouchers.map((voucher) => (
                      <tr key={voucher.code} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-4 px-5 font-mono font-extrabold text-base text-slate-900">
                          {voucher.code}
                        </td>
                        <td className="py-4 px-5 font-extrabold text-emerald-700 text-base">
                          -{voucher.discountPercent}% OFF
                        </td>
                        <td className="py-4 px-5 text-xs font-medium text-slate-600">
                          {voucher.description}
                        </td>
                        <td className="py-4 px-5 text-center">
                          <button
                            onClick={() => handleToggleVoucher(voucher.code)}
                            className={`px-3 py-1 rounded-full text-xs font-extrabold transition-all cursor-pointer ${
                              voucher.active
                                ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                                : "bg-slate-200 text-slate-600 hover:bg-slate-300"
                            }`}
                          >
                            {voucher.active ? "● Active In Cart" : "○ Disabled"}
                          </button>
                        </td>
                        <td className="py-4 px-5 text-right">
                          <button
                            onClick={() => handleDeleteVoucher(voucher.code)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                            title="Delete Voucher"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 5: INVENTORY & BATCH CONTROL                         */}
          {/* ======================================================== */}
          {activeTab === "inventory" && settings && (
            <div className="space-y-6">
              <div className="admin-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900">
                    Apothecary Batch & Allocation
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Manage current formulation batch certificate number and master allocation quantity.
                  </p>
                </div>
                <button
                  onClick={() => handleSaveStoreSettings({ inventory: settings.inventory })}
                  className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md transition-all cursor-pointer flex items-center gap-2"
                >
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>Save Batch Settings</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="admin-card p-6 space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Active Formulation Batch Reference
                    </label>
                    <input
                      type="text"
                      value={settings.inventory.batchNumber}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          inventory: { ...settings.inventory, batchNumber: e.target.value },
                        })
                      }
                      className="admin-input w-full px-4 py-2.5 rounded-xl font-mono font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Initial Master Batch Allocation (Bottles)
                    </label>
                    <input
                      type="number"
                      value={settings.inventory.initialStock}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          inventory: { ...settings.inventory, initialStock: parseInt(e.target.value) || 0 },
                        })
                      }
                      className="admin-input w-full px-4 py-2.5 rounded-xl font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Low Stock Urgency Alert Threshold
                    </label>
                    <input
                      type="number"
                      value={settings.inventory.lowStockThreshold}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          inventory: { ...settings.inventory, lowStockThreshold: parseInt(e.target.value) || 0 },
                        })
                      }
                      className="admin-input w-full px-4 py-2.5 rounded-xl font-bold"
                    />
                  </div>
                </div>

                <div className="admin-card p-6 space-y-4">
                  <h4 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider">
                    Automated Inventory Telemetry
                  </h4>
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 leading-relaxed">
                    <p className="font-bold flex items-center gap-1.5 mb-1">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      Real-time Front-End Urgency Badge Active
                    </p>
                    The storefront and checkout calculate remaining bottles directly from registered Supabase orders. If stock drops below {settings.inventory.lowStockThreshold} units, a priority allocation warning pulses on the hero banner.
                  </div>

                  <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900 leading-relaxed">
                    <p className="font-bold flex items-center gap-1.5 mb-1">
                      <Send className="w-4 h-4 text-blue-600" />
                      Dual Telegram Dispatch Channel
                    </p>
                    Every order and dispatch triggers real-time alerts to Chat ID <code>5195615040</code> and <code>6222427797</code>.
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 6: BUSINESS EMAIL (SMTP)                             */}
          {/* ======================================================== */}
          {activeTab === "smtp" && settings && (
            <div className="space-y-6">
              <div className="admin-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900">
                    Business Email Dispatcher (SMTP)
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Connect your official business mailbox (e.g. <code>concierge@s4beauty.co.uk</code>) to transmit luxury order dispatch notifications.
                  </p>
                </div>
                <button
                  onClick={() => handleSaveStoreSettings({ smtp: settings.smtp })}
                  className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md transition-all cursor-pointer flex items-center gap-2"
                >
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>Save SMTP Settings</span>
                </button>
              </div>

              <div className="admin-card p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    SMTP Host Server
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. mail.s4beauty.co.uk or smtp.gmail.com"
                    value={settings.smtp.host}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        smtp: { ...settings.smtp, host: e.target.value },
                      })
                    }
                    className="admin-input w-full px-4 py-2.5 rounded-xl font-mono text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    SMTP Port
                  </label>
                  <input
                    type="number"
                    value={settings.smtp.port}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        smtp: { ...settings.smtp, port: parseInt(e.target.value) || 465 },
                      })
                    }
                    className="admin-input w-full px-4 py-2.5 rounded-xl font-mono text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    SMTP Username / Email
                  </label>
                  <input
                    type="text"
                    placeholder="concierge@s4beauty.co.uk"
                    value={settings.smtp.user}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        smtp: { ...settings.smtp, user: e.target.value },
                      })
                    }
                    className="admin-input w-full px-4 py-2.5 rounded-xl text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    SMTP Password / App Password
                  </label>
                  <input
                    type="password"
                    placeholder="••••••••••••"
                    value={settings.smtp.pass}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        smtp: { ...settings.smtp, pass: e.target.value },
                      })
                    }
                    className="admin-input w-full px-4 py-2.5 rounded-xl text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Sender Display Name
                  </label>
                  <input
                    type="text"
                    value={settings.smtp.fromName}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        smtp: { ...settings.smtp, fromName: e.target.value },
                      })
                    }
                    className="admin-input w-full px-4 py-2.5 rounded-xl text-sm font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Sender Email Address
                  </label>
                  <input
                    type="email"
                    value={settings.smtp.fromEmail}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        smtp: { ...settings.smtp, fromEmail: e.target.value },
                      })
                    }
                    className="admin-input w-full px-4 py-2.5 rounded-xl text-sm font-semibold"
                  />
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* TAB 7: INQUIRIES DESK                                    */}
          {/* ======================================================== */}
          {activeTab === "inquiries" && (
            <div className="space-y-6">
              <div className="admin-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900">
                    Customer Concierge Desk
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Direct inquiries submitted via the S4 Beauty contact console.
                  </p>
                </div>
                <div className="text-xs font-bold text-slate-500">
                  Total Inquiries: <span className="text-slate-900">{inquiries.length}</span>
                </div>
              </div>

              <div className="space-y-4">
                {inquiries.length === 0 ? (
                  <div className="admin-card p-12 text-center text-slate-400 text-sm">
                    No customer inquiries received yet.
                  </div>
                ) : (
                  inquiries.map((inq) => (
                    <div key={inq.id} className="admin-card p-6 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs">
                            {inq.name.charAt(0)}
                          </div>
                          <div>
                            <h4 className="text-base font-extrabold text-slate-900">{inq.name}</h4>
                            <p className="text-xs text-slate-500">
                              Contact: {inq.contact || inq.phone || inq.email || "—"}
                            </p>
                          </div>
                        </div>
                        <span className="text-xs font-medium text-slate-400">
                          {new Date(inq.created_at).toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>

                      {inq.subject && (
                        <p className="text-xs font-bold uppercase tracking-wider text-amber-800 bg-amber-50 px-2.5 py-1 rounded-md inline-block">
                          {inq.subject}
                        </p>
                      )}

                      <p className="text-sm font-medium text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100">
                        "{inq.message}"
                      </p>

                      <div className="pt-1 flex items-center justify-end gap-3">
                        {inq.email && (
                          <a
                            href={`mailto:${inq.email}`}
                            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-xs"
                          >
                            Reply via Email →
                          </a>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ======================================================== */}
      {/* 1-CLICK DISPATCH MODAL                                   */}
      {/* ======================================================== */}
      {dispatchModalOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-6 shadow-2xl border border-slate-200 animate-scaleUp">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full">
                  1-Click Dispatch & Notification
                </span>
                <h3 className="text-xl font-extrabold text-slate-900 mt-1">
                  Send Dispatch Email • #{selectedOrder.id.slice(0, 8)}
                </h3>
              </div>
              <button
                onClick={() => setDispatchModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Customer Details Box */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="font-semibold text-slate-500">Recipient Customer:</span>
                <span className="font-bold text-slate-900">{selectedOrder.customer_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-slate-500">Customer Email:</span>
                <span className="font-bold text-slate-900">{selectedOrder.email || "No email specified"}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-slate-500">Consignment Items:</span>
                <span className="font-bold text-slate-900">
                  {selectedOrder.quantity}x {selectedOrder.product} ({selectedOrder.total_price})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-slate-500">Destination Address:</span>
                <span className="font-medium text-slate-700 text-right max-w-xs truncate">
                  {selectedOrder.address || "—"}
                </span>
              </div>
            </div>

            {/* Courier Selection */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                Assigned Courier Network
              </label>
              <select
                value={selectedCourier}
                onChange={(e) => {
                  setSelectedCourier(e.target.value);
                  setTrackingNumber(generateTrackingNumber(e.target.value));
                }}
                className="admin-input w-full px-4 py-2.5 rounded-xl font-bold text-sm"
              >
                <option value="Royal Mail Tracked 24">Royal Mail Tracked 24 (Standard UK Delivery)</option>
                <option value="DPD Pre-12:00 Next Day">DPD Pre-12:00 Priority Next Day UK</option>
                <option value="DHL Express International">DHL Express Priority International</option>
              </select>
            </div>

            {/* Tracking ID */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Carrier Consignment Tracking ID
                </label>
                <button
                  type="button"
                  onClick={() => setTrackingNumber(generateTrackingNumber(selectedCourier))}
                  className="text-xs font-bold text-amber-700 hover:text-amber-800"
                >
                  Generate New ID
                </button>
              </div>
              <input
                type="text"
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value)}
                className="admin-input w-full px-4 py-2.5 rounded-xl font-mono font-extrabold text-base text-amber-800"
              />
            </div>

            {/* Custom Atelier Note */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                Personalized London Atelier Note (Optional)
              </label>
              <textarea
                rows={2}
                value={customDispatchNote}
                onChange={(e) => setCustomDispatchNote(e.target.value)}
                placeholder="e.g. Hand-packaged with complimentary velvet travel pouch."
                className="admin-input w-full px-4 py-2.5 rounded-xl text-xs font-medium resize-none"
              />
            </div>

            {/* Automated Telemetry Summary */}
            <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900 leading-relaxed">
              <p className="font-bold flex items-center gap-1.5">
                <Mail className="w-4 h-4 text-blue-600" />
                Automated Customer Email & Telegram Transmission
              </p>
              Transmits luxury HTML dispatch letter with direct consignment tracking link (<code>/track?consignment={trackingNumber}</code>) and alerts admin Telegram.
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDispatchModalOpen(false)}
                className="px-5 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={dispatchSending}
                onClick={handleSendDispatch}
                className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs shadow-lg transition-all flex items-center gap-2 cursor-pointer"
              >
                <Send className={`w-4 h-4 text-amber-400 ${dispatchSending ? "animate-spin" : ""}`} />
                <span>{dispatchSending ? "Transmitting..." : "Confirm Dispatch & Send Email"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
