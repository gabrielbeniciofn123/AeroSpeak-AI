"use client";

import { useId } from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useApp } from "@/components/providers/app-provider";
import { competencies, evolution } from "@/mocks/data";
import type { Competency } from "@/types";

export function EvolutionChart({
  compact = false,
  range = "all",
}: {
  compact?: boolean;
  range?: "all" | "month";
}) {
  const { state, t } = useApp();
  const id = useId().replace(/:/g, "");
  const points = range === "month" ? evolution.slice(-4) : evolution;
  const data = points.map((item) => ({
    ...item,
    label: item[state.locale],
    goal: state.profile.target,
  }));
  return (
    <div
      className="chart-wrap"
      role="img"
      aria-label={
        t(
          "Evolução demonstrativa do nível de 3 para 4, com meta ICAO",
          "Sample level progress from 3 to 4, with ICAO goal",
        ) + ` ${state.profile.target}`
      }
    >
      <ResponsiveContainer
        width="100%"
        height={compact ? 220 : 260}
        minWidth={0}
        initialDimension={{ width: 500, height: compact ? 220 : 260 }}
      >
        <ComposedChart data={data} margin={{ left: -28, right: 8, top: 15, bottom: 0 }}>
          <defs>
            <linearGradient id={`fill-${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2563eb" stopOpacity={0.15} />
              <stop offset="100%" stopColor="#2563eb" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="var(--chart-grid)" strokeDasharray="3 4" />
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 10, fill: "var(--muted)" }}
            tickMargin={14}
            interval="preserveStartEnd"
          />
          <YAxis
            domain={[2, 6]}
            ticks={[2, 3, 4, 5, 6]}
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 10, fill: "var(--muted)" }}
            tickMargin={9}
          />
          <Tooltip
            content={({ active, payload, label }) =>
              active && payload?.length ? (
                <div className="chart-tooltip">
                  <p>{String(label)}</p>
                  <b>
                    {t("Nível de treino", "Training level")}: {Number(payload[0]?.value).toFixed(1)}
                  </b>
                </div>
              ) : null
            }
          />
          <Area
            type="monotone"
            dataKey="score"
            stroke="#2563eb"
            fill={`url(#fill-${id})`}
            strokeWidth={2.5}
            dot={{ r: 3, strokeWidth: 2, fill: "var(--surface)", stroke: "#2563eb" }}
            activeDot={{ r: 5 }}
            isAnimationActive={false}
          />
          <Line
            dataKey="goal"
            stroke="#97a7bc"
            strokeWidth={1.3}
            strokeDasharray="5 5"
            dot={false}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CompetencyRadar({
  dark = false,
  items = competencies,
}: {
  dark?: boolean;
  items?: Competency[];
}) {
  const { t } = useApp();
  const data = items.map((item) => ({ name: item.name, score: item.score, target: 6 }));
  return (
    <div
      className="chart-wrap"
      role="img"
      aria-label={
        t("Notas demonstrativas: ", "Sample scores: ") +
        items.map((item) => `${t(item.label)} ${item.score}`).join(", ")
      }
    >
      <ResponsiveContainer
        width="100%"
        height={265}
        minWidth={0}
        initialDimension={{ width: 420, height: 265 }}
      >
        <RadarChart data={data} cx="50%" cy="50%" outerRadius="66%">
          <PolarGrid stroke={dark ? "#344962" : "var(--chart-grid)"} />
          <PolarAngleAxis
            dataKey="name"
            tick={{ fill: dark ? "#b4c6dc" : "var(--muted)", fontSize: 10 }}
          />
          <PolarRadiusAxis domain={[0, 6]} tickCount={4} tick={false} axisLine={false} />
          <Radar
            name="ICAO"
            dataKey="score"
            stroke={dark ? "#60a5fa" : "#2563eb"}
            fill="#2563eb"
            fillOpacity={0.23}
            strokeWidth={2}
            dot={{ fill: dark ? "#8bc1ff" : "#2563eb", r: 3, strokeWidth: 0 }}
            isAnimationActive={false}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
