// The charts of the app samples: an answer of a chart's query as a service sends it (SPAnalyticsDataSearchResult), and the chart drawn from it.
import { U } from "./kit.ts";
import type { Tree } from "./types.ts";

/** The month a chart over time opens on: a member of a TIME dimension is coded by its day. */
const FIRST_MONTH = 6;

type Series = { code: string; label: string; values: number[]; before?: string };

/** The answer of one dimension and its measures; `before` names the measure a series is the earlier period of. */
const answer = (dimension: string, isTime: boolean, members: string[], series: Series[]): Tree => ({
  total: null,
  dimensions: [{
    code: dimension.toLowerCase(), via: null, title: dimension, type: isTime ? "TIME" : "CATEGORY", interval: null,
    members: members.map((label, at) => ({ code: isTime ? `2026-${String(FIRST_MONTH + at).padStart(2, "0")}-01` : label.toUpperCase().replace(/\W+/g, "_"), label, description: null, look: null, isActive: true, parentCode: null, data: null, media: null })),
    values: members.map((_, at) => at), totalIndex: null, otherIndex: null,
  }],
  metrics: series.map((one) => ({
    mtype: "VALUE", code: one.before ? `${one.before}.PREV` : one.code, metricCode: one.before ?? one.code, aggregation: "SUM",
    field: { mtype: "NUMBER", code: one.code, label: one.label, shortLabel: null, info: null, description: null, display: "TEXT", decimals: 0, min: null, max: null, minLabel: null, maxLabel: null },
    unitCode: null, icon: null, better: "UP", hue: null, compareToCode: one.before ?? null, values: { values: one.values, gaps: [] }, targets: null,
  })),
  rowCount: members.length, timezone: "UTC", range: null, countedAt: "2026-12-01T00:00:00.000Z",
});

const plot = (mark: string, metricCodes: string[]): Tree => ({
  mtype: "PLOT", dimensionCode: null, metricCode: null, look: null, splitCode: null,
  layers: [{ mark, metricCodes, stack: "NONE", curve: "LINEAR", pane: 0, axis: null, hasLabels: false, isGapJoined: false, hues: [] }],
  references: [], isHorizontal: false, colorBy: null,
});

const MONTHS = ["Jun", "Jul", "Aug", "Sep", "Oct", "Nov"];
const HEIGHT = 240;

/** Enrolments by month as a line, the half year before drawn with it. */
export const trendChart = (): Tree => U("DSChart", { height: HEIGHT, chart: plot("LINE", ["enrolments"]), data: answer("Month", true, MONTHS, [
  { code: "enrolments", label: "Enrolments", values: [158, 821, 758, 3470, 3135, 3851] },
  { code: "before", label: "The half year before", values: [96, 158, 410, 758, 1210, 1684], before: "enrolments" },
]) });

/** Each subject's part of the enrolments. */
export const shareChart = (): Tree => U("DSChart", { height: HEIGHT, chart: { mtype: "PIE", dimensionCode: null, metricCode: null, look: null, layout: "DONUT" }, data: answer("Subject", false, ["Arts and crafts", "Design", "Food and drink", "Development"], [
  { code: "enrolments", label: "Enrolments", values: [1540, 1020, 810, 481] },
]) });

/** Seats sold by city, side by side. */
export const barsChart = (): Tree => U("DSChart", { height: HEIGHT, chart: plot("BAR", ["seats"]), data: answer("City", false, ["Pune", "Mumbai", "Bengaluru", "Delhi"], [
  { code: "seats", label: "Seats sold", values: [412, 386, 297, 164] },
]) });

/** The steps from signing up to finishing a course. */
export const funnelChart = (): Tree => U("DSChart", { height: HEIGHT, chart: { mtype: "FUNNEL", dimensionCode: null, metricCode: null, look: null, layout: "BARS" }, data: answer("Stage", false, ["Signed up", "Enrolled", "Paid", "Started", "Completed"], [
  { code: "learners", label: "Learners", values: [7850, 5799, 5296, 5210, 4458] },
]) });
