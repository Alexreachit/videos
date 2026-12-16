"use client";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ReferenceLine, BarChart, Bar, Cell, LabelList } from "recharts";
import { fmtEuro } from "@/lib/format";

const achse = { stroke: "var(--muted)", fontSize: 11, tickLine: false, axisLine: false };
const tooltipStil = { contentStyle: { background: "var(--card)", border: "1px solid var(--line)", borderRadius: 8, fontSize: 12, color: "var(--fg)" }, labelStyle: { color: "var(--muted)" } };
const kurzEuro = (v: number) => (Math.abs(v) >= 1000 ? `${(v / 1000).toLocaleString("de-DE", { maximumFractionDigits: 0 })} T€` : `${v.toLocaleString("de-DE", { maximumFractionDigits: 0 })} €`);

export interface LinienSerie { key: string; label: string; farbe: string; gestrichelt?: boolean }

/** Liniendiagramm über Jahre (eine Achse, max. 3 Serien, Legende + Tooltip). */
export function JahresLinien({ daten, serien, hoehe = 260, nulllinie, xLabel = (j) => `J${j}`, tipLabel = (j) => `Jahr ${j}` }: { daten: Record<string, number>[]; serien: LinienSerie[]; hoehe?: number; nulllinie?: boolean; xLabel?: (j: number) => string; tipLabel?: (j: number) => string }) {
  return (
    <div style={{ width: "100%", height: hoehe }}>
      <ResponsiveContainer>
        <LineChart data={daten} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
          <CartesianGrid stroke="var(--grid)" vertical={false} />
          <XAxis dataKey="jahr" {...achse} tickFormatter={(j) => xLabel(Number(j))} minTickGap={16} />
          <YAxis {...achse} tickFormatter={kurzEuro} width={68} />
          {nulllinie && <ReferenceLine y={0} stroke="var(--muted)" />}
          <Tooltip {...tooltipStil} formatter={(v, n) => [fmtEuro(Number(v)), String(n)]} labelFormatter={(j) => tipLabel(Number(j))} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          {serien.map((s) => (
            <Line key={s.key} dataKey={s.key} name={s.label} stroke={s.farbe} strokeWidth={2} dot={false} activeDot={{ r: 4, stroke: "var(--card)", strokeWidth: 2 }} strokeDasharray={s.gestrichelt ? "5 4" : undefined} isAnimationActive={false} />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Horizontale Balken mit Vorzeichenfarbe (positiv blau, negativ rot) und Direktbeschriftung. */
export function VorzeichenBalken({ daten, hoehe }: { daten: { label: string; wert: number }[]; hoehe?: number }) {
  return (
    <div style={{ width: "100%", height: hoehe ?? Math.max(160, daten.length * 34 + 20) }}>
      <ResponsiveContainer>
        <BarChart data={daten} layout="vertical" margin={{ top: 4, right: 64, left: 4, bottom: 4 }} barCategoryGap={6}>
          <CartesianGrid stroke="var(--grid)" horizontal={false} />
          <XAxis type="number" {...achse} tickFormatter={kurzEuro} />
          <YAxis type="category" dataKey="label" {...achse} width={150} />
          <ReferenceLine x={0} stroke="var(--muted)" />
          <Tooltip {...tooltipStil} cursor={{ fill: "var(--grid)" }} formatter={(v) => [fmtEuro(Number(v)), "Cashflow/Monat"]} />
          <Bar dataKey="wert" radius={4} isAnimationActive={false}>
            {daten.map((d) => <Cell key={d.label} fill={d.wert >= 0 ? "var(--s1)" : "var(--neg)"} />)}
            <LabelList dataKey="wert" position="right" formatter={(v) => fmtEuro(Number(v), 0)} style={{ fontSize: 11, fill: "var(--fg)" }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
