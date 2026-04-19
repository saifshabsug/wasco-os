"use client";

import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import type {
  MonthlyRevenue,
  ClientLtv,
  SupplierPerformance,
  DocTypeBreakdown,
} from "@/lib/data/analytics";

const RED = "#c8102e";
const RED_SOFT = "#f8d0d6";
const AMBER = "#d97706";
const BLUE = "#2563eb";
const GREEN = "#059669";
const ZINC = "#71717a";

function formatMoney(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(1)}k`;
  return `$${n.toFixed(0)}`;
}

export function RevenueChart({ data }: { data: MonthlyRevenue[] }) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
      <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-zinc-500">
        Monthly revenue (NV + CI, last 12 months)
      </h3>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
          <XAxis dataKey="month" fontSize={11} />
          <YAxis fontSize={11} tickFormatter={formatMoney} />
          <Tooltip
            formatter={(value) => formatMoney(Number(value ?? 0))}
            labelStyle={{ fontSize: 12 }}
            contentStyle={{ fontSize: 12, border: "1px solid #e4e4e7" }}
          />
          <Bar dataKey="revenue" fill={RED} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ClientLtvChart({ data }: { data: ClientLtv[] }) {
  const chartData = data.slice(0, 8).map((c) => ({
    name:
      c.clientName.length > 20
        ? c.clientName.slice(0, 18) + "…"
        : c.clientName,
    value: c.lifetimeValue,
  }));
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
      <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-zinc-500">
        Client lifetime value (top 8)
      </h3>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={chartData} layout="vertical">
          <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
          <XAxis type="number" fontSize={11} tickFormatter={formatMoney} />
          <YAxis type="category" dataKey="name" fontSize={11} width={120} />
          <Tooltip
            formatter={(value) => formatMoney(Number(value ?? 0))}
            contentStyle={{ fontSize: 12, border: "1px solid #e4e4e7" }}
          />
          <Bar dataKey="value" fill={BLUE} radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DocTypeChart({ data }: { data: DocTypeBreakdown[] }) {
  const COLORS: Record<string, string> = {
    QT: BLUE,
    NV: RED,
    PR: AMBER,
    CI: GREEN,
    PL: ZINC,
  };
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
      <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-zinc-500">
        Documents by type
      </h3>
      <ResponsiveContainer width="100%" height={260}>
        <PieChart>
          <Pie
            data={data}
            dataKey="count"
            nameKey="docType"
            cx="50%"
            cy="50%"
            outerRadius={85}
            label={(entry: { name?: string; value?: number }) =>
              `${entry.name ?? ""}: ${entry.value ?? 0}`
            }
            style={{ fontSize: 11 }}
          >
            {data.map((entry, i) => (
              <Cell key={i} fill={COLORS[entry.docType] ?? ZINC} />
            ))}
          </Pie>
          <Legend wrapperStyle={{ fontSize: 12 }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SupplierSpendChart({ data }: { data: SupplierPerformance[] }) {
  const chartData = data.slice(0, 8).map((s) => ({
    name:
      s.supplierName.length > 18
        ? s.supplierName.slice(0, 16) + "…"
        : s.supplierName,
    spend: s.totalSpend,
  }));
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
      <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-zinc-500">
        Supplier spend (top 8 by total order costs)
      </h3>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={chartData} layout="vertical">
          <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
          <XAxis type="number" fontSize={11} tickFormatter={formatMoney} />
          <YAxis type="category" dataKey="name" fontSize={11} width={120} />
          <Tooltip
            formatter={(value) => formatMoney(Number(value ?? 0))}
            contentStyle={{ fontSize: 12, border: "1px solid #e4e4e7" }}
          />
          <Bar dataKey="spend" fill={AMBER} radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
