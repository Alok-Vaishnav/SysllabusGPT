"use client";

import { useEffect, useState } from "react";
import { CircleCheck, CircleX, LoaderCircle } from "lucide-react";

type Status = { state: "checking" | "connected" | "disconnected"; message: string };

export default function DatabaseStatus() {
  const [status, setStatus] = useState<Status>({ state: "checking", message: "Checking MongoDB connection" });

  useEffect(() => {
    let mounted = true;
    const check = async () => {
      try {
        const response = await fetch("/api/health/database", { cache: "no-store" });
        const result = (await response.json()) as { connected?: boolean; message?: string };
        if (mounted) {
          setStatus({
            state: result.connected ? "connected" : "disconnected",
            message: result.message ?? "MongoDB is not connected.",
          });
        }
      } catch {
        if (mounted) setStatus({ state: "disconnected", message: "Could not check the MongoDB connection." });
      }
    };

    void check();
    const interval = window.setInterval(check, 30_000);
    return () => {
      mounted = false;
      window.clearInterval(interval);
    };
  }, []);

  const connected = status.state === "connected";
  const checking = status.state === "checking";
  const Icon = checking ? LoaderCircle : connected ? CircleCheck : CircleX;

  return (
    <span
      role="status"
      title={status.message}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[11px] font-semibold ${
        checking
          ? "border-slate-200 bg-slate-50 text-slate-500"
          : connected
            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
            : "border-rose-200 bg-rose-50 text-rose-700"
      }`}
    >
      <Icon className={`h-3.5 w-3.5 ${checking ? "animate-spin" : ""}`} />
      {checking ? "Checking MongoDB" : connected ? "MongoDB connected" : "MongoDB not connected"}
    </span>
  );
}
