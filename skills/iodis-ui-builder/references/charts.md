# IodisUI Charts Reference

Charts live in a separate package. Install it alongside `@iodis-ui/react`:

```bash
# npm
npm install @iodis-ui/charts recharts

# pnpm
pnpm add @iodis-ui/charts recharts

# yarn
yarn add @iodis-ui/charts recharts
```

Imports come from `@iodis-ui/charts`, not `@iodis-ui/react`:

```ts
import { BarList, BarSegment, Chart, useChart } from "@iodis-ui/charts"
import type { BarListData, UseChartProps } from "@iodis-ui/charts"
```

Every example below is a complete component. Call `get_component_example` (MCP)
with `bar-chart`, `area-chart`, `line-chart`, `pie-chart`, `donut-chart`,
`bar-list` or `bar-segment` for more.

---

## Three chart types

| Component               | Best for                                       | Recharts? |
| ----------------------- | ---------------------------------------------- | --------- |
| `BarList`               | Rankings, comparisons (horizontal bar per row) | No        |
| `BarSegment`            | Composition / parts of a whole (stacked bar)   | No        |
| `Chart.Root` + Recharts | Line, area, bar, pie, radar, and more          | Yes       |

---

## `useChart` — the core hook

Every chart starts with `useChart`. It processes data, resolves color tokens,
and provides utilities used throughout the chart's compound components. It is a
hook: call it inside a component.

`useChart({ data, series, sort })`:

| Option   | Value                                                                     |
| -------- | ------------------------------------------------------------------------- |
| `data`   | Array of data objects                                                     |
| `series` | Which keys to plot and how: `{ name, color, label?, stackId?, yAxisId? }` |
| `sort`   | Optional: `{ by: "value", direction: "desc" }`                            |

`name` is a key of the data objects. `color` is an IodisUI color token
(`teal.solid`, `blue.500`, `border.muted`) or a CSS color (`#3b82f6`).

**Useful return values:**

```tsx
import { useChart } from "@iodis-ui/charts"

export function RevenueSummary() {
  const chart = useChart({
    data: [
      { month: "Jan", revenue: 1_200_000 },
      { month: "Feb", revenue: 980_000 },
    ],
    series: [{ name: "revenue", color: "teal.solid" }],
  })

  const compact = chart.formatNumber({ notation: "compact" }) // 1.2M
  const total = chart.getTotal("revenue") // sum of all values
  const max = chart.getMax("revenue") // also getMin
  const share = chart.getValuePercent("revenue", max) // % of total
  const color = chart.color("teal.solid") // token → CSS color for Recharts
  const key = chart.key("month") // typed data key for Recharts

  return (
    <p style={{ color }} data-key={key}>
      {compact(total)} total, best month {share.toFixed(0)}% (
      {chart.data.length} months, {chart.series.length} series)
    </p>
  )
}
```

---

## BarList

Horizontal bar chart — one bar per data row. Good for leaderboards, traffic
sources, top items. Each row is a `BarListData`: `name`, `value`, optional
`href`.

```tsx
import { BarList, type BarListData, useChart } from "@iodis-ui/charts"

export function TrafficSources() {
  const chart = useChart<BarListData>({
    data: [
      { name: "Google", value: 1_200_000 },
      { name: "Direct", value: 840_000 },
      { name: "Twitter", value: 320_000 },
      { name: "LinkedIn", value: 95_000 },
    ],
    sort: { by: "value", direction: "desc" },
    series: [{ name: "name", color: "teal.subtle" }],
  })

  return (
    <BarList.Root chart={chart}>
      <BarList.Content>
        <BarList.Label title="Source" flex="1">
          <BarList.Bar tooltip />
        </BarList.Label>
        <BarList.Label title="Visits" minW="16" titleAlignment="end">
          <BarList.Value valueFormatter={(v) => `${(v / 1000).toFixed(0)}K`} />
        </BarList.Label>
        <BarList.Label title="%" minW="12" titleAlignment="end">
          <BarList.Value
            valueFormatter={(v) =>
              `${chart.getValuePercent("value", v).toFixed(0)}%`
            }
          />
        </BarList.Label>
      </BarList.Content>
    </BarList.Root>
  )
}
```

One `BarList.Label` per column; `valueFormatter` formats the value of a column.

---

## BarSegment

Single horizontal bar broken into colored segments. Good for showing how a total
is split across categories (budget, traffic, inventory). Each segment has
`name`, `value` and `color` (a color token).

```tsx
import { BarSegment, useChart } from "@iodis-ui/charts"

export function TrafficSplit() {
  const chart = useChart({
    data: [
      { name: "Google", value: 500_000, color: "teal.solid" },
      { name: "Direct", value: 300_000, color: "blue.solid" },
      { name: "Twitter", value: 150_000, color: "purple.solid" },
      { name: "LinkedIn", value: 50_000, color: "orange.solid" },
    ],
    sort: { by: "value", direction: "desc" },
  })

  return (
    <BarSegment.Root chart={chart}>
      <BarSegment.Content>
        <BarSegment.Value />
        <BarSegment.Bar tooltip>
          {/* Optional: a reference line, e.g. a target */}
          <BarSegment.Reference label="Target" value={600_000} />
        </BarSegment.Bar>
        <BarSegment.Label />
      </BarSegment.Content>
      <BarSegment.Legend showPercent showValue />
    </BarSegment.Root>
  )
}
```

---

## Chart.Root + Recharts

Wrapper for any Recharts chart. Handles sizing, token resolution, and styled
tooltips and legends. You still compose the chart using standard Recharts
components — `BarChart`, `AreaChart`, `LineChart`, `PieChart`, etc.

### Bar chart

```tsx
import { Chart, useChart } from "@iodis-ui/charts"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

export function RevenueChart() {
  const chart = useChart({
    data: [
      { month: "Jan", revenue: 186, expenses: 80 },
      { month: "Feb", revenue: 165, expenses: 95 },
      { month: "Mar", revenue: 210, expenses: 110 },
    ],
    series: [
      { name: "revenue", color: "teal.solid" },
      { name: "expenses", color: "orange.solid" },
    ],
  })

  return (
    <Chart.Root maxH="sm" chart={chart}>
      <BarChart data={chart.data}>
        <CartesianGrid stroke={chart.color("border.muted")} vertical={false} />
        <XAxis dataKey={chart.key("month")} />
        <YAxis />
        <Tooltip cursor={false} content={<Chart.Tooltip />} />
        <Legend content={<Chart.Legend />} />
        {chart.series.map((item) => (
          <Bar
            key={item.name}
            dataKey={chart.key(item.name)}
            fill={chart.color(item.color)}
            radius={4}
          />
        ))}
      </BarChart>
    </Chart.Root>
  )
}
```

### Area chart with gradients

`Chart.Gradient` defines an SVG gradient for area fills; it must be inside
`<defs>`.

```tsx
import { Chart, useChart } from "@iodis-ui/charts"
import { Area, AreaChart, CartesianGrid, Tooltip, XAxis } from "recharts"

export function VisitsChart() {
  const chart = useChart({
    data: [
      { month: "Jan", mobile: 120, desktop: 80 },
      { month: "Feb", mobile: 150, desktop: 95 },
      { month: "Mar", mobile: 170, desktop: 110 },
    ],
    series: [
      { name: "mobile", color: "teal.solid" },
      { name: "desktop", color: "purple.solid" },
    ],
  })

  return (
    <Chart.Root maxH="sm" chart={chart}>
      <AreaChart data={chart.data}>
        <defs>
          {chart.series.map((item) => (
            <Chart.Gradient
              key={item.name}
              id={`${item.name}-gradient`}
              stops={[
                { offset: "0%", color: item.color, opacity: 0.3 },
                { offset: "100%", color: item.color, opacity: 0 },
              ]}
            />
          ))}
        </defs>
        <CartesianGrid stroke={chart.color("border.muted")} vertical={false} />
        <XAxis dataKey={chart.key("month")} />
        <Tooltip cursor={false} content={<Chart.Tooltip />} />
        {chart.series.map((item) => (
          <Area
            key={item.name}
            dataKey={chart.key(item.name)}
            stroke={chart.color(item.color)}
            fill={`url(#${item.name}-gradient)`}
            stackId="a"
          />
        ))}
      </AreaChart>
    </Chart.Root>
  )
}
```

### Pie / donut chart

`Chart.RadialText` centers a title and a description inside a donut.

```tsx
import { Chart, useChart } from "@iodis-ui/charts"
import { Cell, Label, Pie, PieChart, Tooltip } from "recharts"

export function BrowserShare() {
  const chart = useChart({
    data: [
      { browser: "Chrome", visitors: 275, color: "teal.solid" },
      { browser: "Safari", visitors: 200, color: "blue.solid" },
      { browser: "Firefox", visitors: 120, color: "orange.solid" },
      { browser: "Edge", visitors: 80, color: "purple.solid" },
    ],
  })

  return (
    <Chart.Root maxH="sm" chart={chart}>
      <PieChart>
        <Tooltip content={<Chart.Tooltip hideLabel />} />
        <Pie
          data={chart.data}
          dataKey={chart.key("visitors")}
          nameKey={chart.key("browser")}
          innerRadius="60%" // remove for a filled pie
          paddingAngle={2}
          isAnimationActive={false}
        >
          {chart.data.map((item) => (
            <Cell key={item.browser} fill={chart.color(item.color)} />
          ))}
          <Label
            content={({ viewBox }) => (
              <Chart.RadialText
                viewBox={viewBox}
                title={chart.getTotal("visitors").toLocaleString()}
                description="Total visitors"
              />
            )}
          />
        </Pie>
      </PieChart>
    </Chart.Root>
  )
}
```

---

## Tooltip and legend options

```tsx
import { Chart, useChart } from "@iodis-ui/charts"
import { Legend, Line, LineChart, Tooltip, XAxis } from "recharts"

export function SignupsChart() {
  const chart = useChart({
    data: [
      { day: "Mon", web: 40, app: 24 },
      { day: "Tue", web: 30, app: 13 },
    ],
    series: [
      { name: "web", color: "blue.solid", label: "Web" },
      { name: "app", color: "green.solid", label: "App" },
    ],
  })

  return (
    <Chart.Root maxH="sm" chart={chart}>
      <LineChart data={chart.data}>
        <XAxis dataKey={chart.key("day")} />
        <Tooltip
          cursor={false}
          content={
            <Chart.Tooltip
              showTotal // sum of all series at the bottom
              indicator="line" // "dot" | "line" | "dashed"
              formatter={(value) => `${value} sign-ups`}
            />
          }
        />
        <Legend
          content={
            <Chart.Legend
              title="Channels"
              interaction="hover" // "hover" | "click"
            />
          }
          verticalAlign="top"
          align="right"
        />
        {chart.series.map((item) => (
          <Line
            key={item.name}
            dataKey={chart.key(item.name)}
            stroke={chart.color(item.color)}
            strokeWidth={2}
            dot={false}
          />
        ))}
      </LineChart>
    </Chart.Root>
  )
}
```

Legend interaction highlights/dims series on hover or click.

---

## Colors and theming

All chart colors accept IodisUI color tokens or plain CSS colors:

| Kind                                         | Example                                     |
| -------------------------------------------- | ------------------------------------------- |
| Semantic tokens (respond to light/dark mode) | `teal.solid`, `blue.subtle`, `border.muted` |
| Palette steps                                | `blue.500`                                  |
| Raw CSS                                      | `#3b82f6`, `hsl(210, 100%, 56%)`            |

Use `chart.color(token)` to resolve a token to a CSS value wherever Recharts
needs a string (e.g. `fill`, `stroke`, `CartesianGrid stroke`).

Recommended color tokens for multi-series charts, in order: `teal.solid`,
`blue.solid`, `purple.solid`, `orange.solid`, `red.solid`.

---

## Output format

When building chart components:

1. Show the `useChart` setup and data shape first
2. Produce complete, runnable JSX with correct imports from both
   `@iodis-ui/charts` and `recharts`
3. Use `chart.color("border.muted")` for grid lines so they respect dark mode
4. Default `Chart.Root` to `maxH="sm"` unless the user specifies a size
5. Include a `Tooltip` with `<Chart.Tooltip />` on every chart — it's almost
   always wanted
6. Note the install command if the project doesn't already have
   `@iodis-ui/charts`
