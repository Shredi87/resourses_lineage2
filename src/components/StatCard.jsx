import React from "react";
import { formatPrice } from "../market-utils";

export function StatCard({ title, value, t }) {
  return (
    <div className="stat-card">
      <span>{title}</span>
      <strong>{Number.isFinite(value) ? formatPrice(value, t) : "-"}</strong>
    </div>
  );
}
