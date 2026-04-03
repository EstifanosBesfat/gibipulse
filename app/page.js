"use client";

import { useMemo, useState } from "react";
import { Activity, Droplets, Radio, Send, Wifi, Zap } from "lucide-react";

const severityStyles = {
  High: "bg-red-500/20 text-red-200 border-red-400/40",
  Medium: "bg-amber-500/20 text-amber-200 border-amber-400/40",
  Low: "bg-emerald-500/20 text-emerald-200 border-emerald-400/40",
};

const categoryIcon = {
  Water: Droplets,
  Electricity: Zap,
  Internet: Wifi,
  Other: Activity,
};

export default function Home() {
  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [reports, setReports] = useState([]);

  const stats = useMemo(() => {
    return reports.reduce(
      (acc, report) => {
        const cat = report.category;
        if (cat === "Water") acc.water += 1;
        if (cat === "Electricity") acc.electricity += 1;
        if (cat === "Internet") acc.internet += 1;
        return acc;
      },
      { water: 0, electricity: 0, internet: 0 },
    );
  }, [reports]);

  const handleSubmit = async () => {
    if (!text.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();

      const newReport = {
        id: crypto.randomUUID(),
        text,
        category: data.category ?? "Other",
        location: data.location ?? "Library",
        severity: data.severity ?? "Medium",
        timestamp: new Date().toISOString(),
      };

      setReports((prev) => [newReport, ...prev]);
      setText("");
    } catch (err) {
      console.error("Submit error", err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-10">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-3xl font-black tracking-tight text-blue-400">
              GIBIPULSE
            </span>
            <span className="rounded-full border border-slate-800 bg-slate-900 px-3 py-1 text-xs uppercase tracking-wide text-slate-300">
              Live Campus Status
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm text-emerald-300">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
            Real-time sync
          </div>
        </header>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Student Portal */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl shadow-blue-500/10">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
                  Student Portal
                </p>
                <h2 className="text-xl font-semibold text-slate-50">
                  Drop your pulse
                </h2>
              </div>
              <Radio className="h-6 w-6 text-blue-400" />
            </div>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="e.g., Mabrat is gone again in Abdisa dorm, room 3B..."
              className="h-56 w-full rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
            />
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-400 disabled:cursor-not-allowed disabled:bg-blue-500/50"
            >
              <Send className="h-4 w-4" />
              {submitting ? "Analyzing..." : "Submit Pulse"}
            </button>
            <p className="mt-3 text-xs text-slate-500">
              Prototype stores pulses in-memory for sub-second latency. Do not
              refresh.
            </p>
          </div>

          {/* Admin Dashboard */}
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <StatCard
                label="Water"
                count={stats.water}
                icon={Droplets}
                accent="text-blue-300"
                border="border-blue-500/30"
              />
              <StatCard
                label="Electricity"
                count={stats.electricity}
                icon={Zap}
                accent="text-red-300"
                border="border-red-500/30"
              />
              <StatCard
                label="Internet"
                count={stats.internet}
                icon={Wifi}
                accent="text-emerald-300"
                border="border-emerald-500/30"
              />
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
                    Live Maintenance Feed
                  </p>
                  <h3 className="text-lg font-semibold text-slate-50">
                    Real-time reports
                  </h3>
                </div>
              </div>
              <div className="flex flex-col gap-3">
                {reports.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-800 bg-slate-950/40 p-6 text-center text-sm text-slate-500">
                    No pulses yet. Submit a report to populate the feed.
                  </div>
                ) : (
                  reports.map((report) => (
                    <ReportCard key={report.id} report={report} />
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, count, icon: Icon, accent, border }) {
  const isActive = count > 0;
  return (
    <div
      className={`rounded-xl border ${isActive ? border : "border-slate-800"} ${
        isActive ? "bg-slate-800" : "bg-slate-900/80"
      } px-4 py-3 shadow-lg shadow-black/20 transition-all duration-500`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
            {label}
          </p>
          <p className="text-2xl font-bold text-slate-50">{count}</p>
        </div>
        <Icon className={`h-6 w-6 ${accent}`} />
      </div>
    </div>
  );
}

function ReportCard({ report }) {
  const Icon = categoryIcon[report.category] ?? Activity;
  const severityClass = severityStyles[report.severity] ?? severityStyles.Medium;

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm text-slate-300">
          <Icon className="h-4 w-4 text-blue-300" />
          <span className="font-semibold text-slate-100">
            {report.location}
          </span>
          <span className="text-slate-500">•</span>
          <span className="text-slate-400">{report.category}</span>
        </div>
        <span
          className={`rounded-full border px-3 py-1 text-xs font-semibold ${severityClass}`}
        >
          {report.severity}
        </span>
      </div>
      <p className="mt-3 text-sm text-slate-100">{report.text}</p>
      <p className="mt-2 text-xs text-slate-500">
        {new Date(report.timestamp).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })}
      </p>
    </div>
  );
}
