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

Imports come from `@iodis-ui/charts`, not `@iodis-ui/react`; the chart
components themselves (`BarChart`, `Line`, `XAxis`, ...) come from `recharts`.

The examples in this file are the examples of the MCP tool
`get_component_example`, generated from the same source (do not edit them here).
Start from the example that is closest to what you need: call
`get_component_example` with the component name, see the table at the end.

## Rule: every Recharts chart has `responsive`

`Chart.Root` sets the box and the colors, not the size of the chart. Without a
size, Recharts draws nothing and reports no error: the card stays empty. Every
Recharts chart inside `Chart.Root` gets the `responsive` prop, as in all the
examples: `<BarChart data={chart.data} responsive>`, `<PieChart responsive>`.
Give `Chart.Root` a height (`maxH="sm"`, `h="72"`) or a size
(`boxSize="200px"`).

---

## Three chart types

| Component               | Best for                                       | Recharts? |
| ----------------------- | ---------------------------------------------- | --------- |
| `BarList`               | Rankings, comparisons (horizontal bar per row) | No        |
| `BarSegment`            | Composition / parts of a whole (stacked bar)   | No        |
| `Chart.Root` + Recharts | Line, area, bar, pie, radar, and more          | Yes       |

---

## `useChart`: the core hook

Every chart starts with `useChart`, called inside the component. It processes
the data, resolves color tokens and provides the helpers that the chart parts
use.

`useChart({ data, series, sort })`:

| Option   | Value                                                                     |
| -------- | ------------------------------------------------------------------------- |
| `data`   | Array of data objects                                                     |
| `series` | Which keys to plot and how: `{ name, color, label?, stackId?, yAxisId? }` |
| `sort`   | Optional: `{ by: "value", direction: "desc" }`                            |

`name` is a key of the data objects. `color` is an IodisUI color token
(`teal.solid`, `blue.500`, `border.muted`) or a CSS color (`#3b82f6`).

What it returns:

| Return value                                                 | Use                                                        |
| ------------------------------------------------------------ | ---------------------------------------------------------- |
| `chart.data`, `chart.series`                                 | Pass `chart.data` to the Recharts chart, map the series    |
| `chart.key(name)`                                            | Typed data key for `dataKey` / `nameKey`                   |
| `chart.color(token)`                                         | Token → CSS color, wherever Recharts needs a string        |
| `chart.formatNumber(options)`, `chart.formatDate(options)`   | Number and date formatters for ticks, labels and tooltips  |
| `chart.getTotal(key)`, `getMin`, `getMax`, `getValuePercent` | Values for labels (`getValuePercent(key, value)`: percent) |
| `chart.getSeriesOpacity(name)`, `highlightedSeries`          | Highlight a series (legend `interaction`)                  |

---

## BarList

Horizontal bar per data row. Good for leaderboards, traffic sources, top items.
Each row is a `BarListData`: `name`, `value`, optional `href`. One
`BarList.Label` per column.

<!-- example bar-list-with-label from get_component_example("bar-list"); generated, do not edit -->

```tsx
"use client"

import { BarList, type BarListData, useChart } from "@iodis-ui/charts"

export const BarListWithLabel = () => {
  const chart = useChart<BarListData>({
    sort: { by: "value", direction: "desc" },
    data: [
      { name: "Google", value: 1200000 },
      { name: "Direct", value: 100000 },
      { name: "Bing", value: 200000 },
      { name: "Yahoo", value: 20000 },
      { name: "ChatGPT", value: 1345000 },
      { name: "Github", value: 100000 },
      { name: "Yandex", value: 100000 },
    ],
    series: [{ name: "name", color: "teal.subtle" }],
  })

  return (
    <BarList.Root chart={chart}>
      <BarList.Content>
        <BarList.Label title="Search Engine" flex="1">
          <BarList.Bar />
        </BarList.Label>
        <BarList.Label title="Downloads" titleAlignment="end">
          <BarList.Value />
        </BarList.Label>
      </BarList.Content>
    </BarList.Root>
  )
}
```

`BarList.Value` takes `valueFormatter` (`bar-list-with-formatter`),
`BarList.Bar` takes `tooltip` (`bar-list-with-tooltip`).

---

## BarSegment

Single horizontal bar broken into colored segments: how a total is split across
categories. Each data row has `name`, `value` and `color` (a color token).

<!-- example bar-segment-with-legend from get_component_example("bar-segment"); generated, do not edit -->

```tsx
"use client"

import { BarSegment, useChart } from "@iodis-ui/charts"

export const BarSegmentWithLegend = () => {
  const chart = useChart({
    sort: { by: "value", direction: "desc" },
    data: [
      { name: "Google", value: 500000, color: "teal.solid" },
      { name: "Direct", value: 100000, color: "blue.solid" },
      { name: "Bing", value: 200000, color: "orange.solid" },
      { name: "Yandex", value: 100000, color: "purple.solid" },
    ],
  })

  return (
    <BarSegment.Root chart={chart}>
      <BarSegment.Content>
        <BarSegment.Value />
        <BarSegment.Bar />
      </BarSegment.Content>
      <BarSegment.Legend showPercent />
    </BarSegment.Root>
  )
}
```

A target line: `BarSegment.Reference` inside `BarSegment.Bar`
(`bar-segment-with-reference`).

---

## Chart.Root + Recharts

Wrapper for any Recharts chart: the box, token resolution, and styled tooltips
and legends (`Chart.Tooltip`, `Chart.Legend`). The chart itself is composed of
Recharts components.

### Bar chart

<!-- example bar-chart-multiple from get_component_example("bar-chart"); generated, do not edit -->

```tsx
"use client"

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

export const BarChartMultiple = () => {
  const chart = useChart({
    data: [
      { type: "mobile", poor: 40, fair: 100, good: 200, excellent: 70 },
      { type: "marketing", poor: 15, fair: 40, good: 120, excellent: 90 },
      { type: "social", poor: 70, fair: 135, good: 220, excellent: 180 },
      { type: "ecommerce", poor: 175, fair: 155, good: 75, excellent: 95 },
    ],
    series: [
      { name: "poor", color: "blue.solid" },
      { name: "fair", color: "orange.solid" },
      { name: "good", color: "yellow.solid" },
      { name: "excellent", color: "green.solid" },
    ],
  })

  return (
    <Chart.Root maxH="sm" chart={chart}>
      <BarChart data={chart.data} responsive>
        <CartesianGrid stroke={chart.color("border.muted")} vertical={false} />
        <XAxis
          tickLine={false}
          dataKey={chart.key("type")}
          stroke={chart.color("border")}
        />
        <YAxis tickLine={false} stroke={chart.color("border")} />
        <Tooltip
          cursor={{ fill: chart.color("bg.muted") }}
          animationDuration={100}
          content={<Chart.Tooltip />}
        />
        <Legend
          layout="vertical"
          align="right"
          verticalAlign="top"
          wrapperStyle={{ paddingLeft: 30 }}
          content={<Chart.Legend orientation="vertical" />}
        />
        {chart.series.map((item) => (
          <Bar
            isAnimationActive={false}
            key={item.name}
            dataKey={chart.key(item.name)}
            fill={chart.color(item.color)}
          />
        ))}
      </BarChart>
    </Chart.Root>
  )
}
```

### Line chart

<!-- example line-chart-basic from get_component_example("line-chart"); generated, do not edit -->

```tsx
"use client"

import { Chart, useChart } from "@iodis-ui/charts"
import { CartesianGrid, Line, LineChart, Tooltip, XAxis, YAxis } from "recharts"

export const LineChartBasic = () => {
  const chart = useChart({
    data: [
      { sale: 10, month: "January" },
      { sale: 95, month: "February" },
      { sale: 87, month: "March" },
      { sale: 88, month: "May" },
      { sale: 65, month: "June" },
      { sale: 90, month: "August" },
    ],
    series: [{ name: "sale", color: "teal.solid" }],
  })

  return (
    <Chart.Root maxH="sm" chart={chart}>
      <LineChart data={chart.data} responsive>
        <CartesianGrid stroke={chart.color("border")} vertical={false} />
        <XAxis
          axisLine={false}
          dataKey={chart.key("month")}
          tickFormatter={(value) => value.slice(0, 3)}
          stroke={chart.color("border")}
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tickMargin={10}
          stroke={chart.color("border")}
        />
        <Tooltip
          animationDuration={100}
          cursor={false}
          content={<Chart.Tooltip />}
        />
        {chart.series.map((item) => (
          <Line
            key={item.name}
            isAnimationActive={false}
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

### Area chart with gradients

`Chart.Gradient` defines an SVG gradient for area fills; it must be inside
`<defs>`.

<!-- example area-chart-with-gradient from get_component_example("area-chart"); generated, do not edit -->

```tsx
"use client"

import { Chart, useChart } from "@iodis-ui/charts"
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

export const AreaChartWithGradient = () => {
  const chart = useChart({
    data: [
      { windows: 186, mac: 80, linux: 120, month: "January" },
      { windows: 165, mac: 95, linux: 110, month: "February" },
      { windows: 190, mac: 87, linux: 125, month: "March" },
      { windows: 195, mac: 88, linux: 130, month: "May" },
      { windows: 182, mac: 98, linux: 122, month: "June" },
      { windows: 175, mac: 90, linux: 115, month: "August" },
      { windows: 180, mac: 86, linux: 124, month: "October" },
      { windows: 185, mac: 91, linux: 126, month: "November" },
    ],
    series: [
      { name: "windows", color: "teal.solid" },
      { name: "mac", color: "purple.solid" },
      { name: "linux", color: "blue.solid" },
    ],
  })

  return (
    <Chart.Root maxH="sm" chart={chart}>
      <AreaChart data={chart.data} responsive>
        <CartesianGrid
          stroke={chart.color("border")}
          vertical={false}
          strokeDasharray="3 3"
        />
        <XAxis
          dataKey={chart.key("month")}
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          tickFormatter={(value) => value.slice(0, 3)}
        />
        <YAxis tickLine={false} axisLine={false} />
        <Tooltip
          cursor={false}
          animationDuration={100}
          content={<Chart.Tooltip />}
        />
        <Legend content={<Chart.Legend />} />

        {chart.series.map((item) => (
          <defs key={item.name}>
            <Chart.Gradient
              id={`${item.name}-gradient`}
              stops={[
                { offset: "0%", color: item.color, opacity: 0.3 },
                { offset: "100%", color: item.color, opacity: 0.05 },
              ]}
            />
          </defs>
        ))}

        {chart.series.map((item) => (
          <Area
            key={item.name}
            type="natural"
            isAnimationActive={false}
            dataKey={chart.key(item.name)}
            fill={`url(#${item.name}-gradient)`}
            stroke={chart.color(item.color)}
            strokeWidth={2}
            stackId="a"
          />
        ))}
      </AreaChart>
    </Chart.Root>
  )
}
```

### Pie chart

<!-- example pie-chart-basic from get_component_example("pie-chart"); generated, do not edit -->

```tsx
"use client"

import { Chart, useChart } from "@iodis-ui/charts"
import { Pie, PieChart, Sector } from "recharts"

export const PieChartBasic = () => {
  const chart = useChart({
    data: [
      { name: "windows", value: 400, color: "blue.solid" },
      { name: "mac", value: 300, color: "orange.solid" },
      { name: "linux", value: 300, color: "pink.solid" },
      { name: "other", value: 200, color: "green.solid" },
    ],
  })

  return (
    <Chart.Root boxSize="200px" mx="auto" chart={chart}>
      <PieChart responsive>
        <Pie
          isAnimationActive={false}
          data={chart.data}
          dataKey={chart.key("value")}
          shape={(props) => (
            <Sector {...props} fill={chart.color(props.payload!.color)} />
          )}
        />
      </PieChart>
    </Chart.Root>
  )
}
```

### Donut chart with a centered label

`Chart.RadialText` centers a title and a description inside a donut; it gets
`viewBox` from the Recharts `Label`.

<!-- example donut-chart-with-centered-text from get_component_example("donut-chart"); generated, do not edit -->

```tsx
"use client"

import { Chart, useChart } from "@iodis-ui/charts"
import { Label, Pie, PieChart, Sector, Tooltip } from "recharts"

export const DonutChartWithCenteredText = () => {
  const chart = useChart({
    data: [
      { name: "windows", value: 400, color: "blue.solid" },
      { name: "mac", value: 300, color: "orange.solid" },
      { name: "linux", value: 300, color: "pink.solid" },
      { name: "other", value: 200, color: "green.solid" },
    ],
  })

  return (
    <Chart.Root boxSize="200px" chart={chart} mx="auto">
      <PieChart responsive>
        <Tooltip
          cursor={false}
          animationDuration={100}
          content={<Chart.Tooltip hideLabel />}
        />
        <Pie
          innerRadius={80}
          outerRadius={100}
          isAnimationActive={false}
          data={chart.data}
          dataKey={chart.key("value")}
          nameKey="name"
          shape={(props) => (
            <Sector {...props} fill={chart.color(props.payload!.color)} />
          )}
        >
          <Label
            content={({ viewBox }) => (
              <Chart.RadialText
                viewBox={viewBox}
                title={chart.getTotal("value").toLocaleString()}
                description="users"
              />
            )}
          />
        </Pie>
      </PieChart>
    </Chart.Root>
  )
}
```

### Legend interaction

`Chart.Legend` with `interaction="hover"` (or `"click"`) highlights a series;
`chart.getSeriesOpacity` dims the others.

<!-- example line-chart-legend-interaction from get_component_example("line-chart"); generated, do not edit -->

```tsx
"use client"

import { Chart, useChart } from "@iodis-ui/charts"
import { HStack, VStack } from "@iodis-ui/react"
import { LuArrowUp } from "react-icons/lu"
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

export const LineChartLegendInteraction = () => {
  const chart = useChart({
    data: [
      { mac: 10, linux: 120, month: "January" },
      { mac: 95, linux: 110, month: "February" },
      { mac: 87, linux: 125, month: "March" },
      { mac: 88, linux: 30, month: "May" },
      { mac: 98, linux: 122, month: "June" },
      { mac: 90, linux: 15, month: "August" },
    ],
    series: [
      { name: "mac", color: "teal.solid" },
      { name: "linux", color: "purple.solid" },
    ],
  })

  return (
    <Container>
      <Chart.Root maxH="sm" chart={chart}>
        <LineChart data={chart.data} responsive>
          <CartesianGrid stroke={chart.color("border")} vertical={false} />
          <XAxis
            axisLine={false}
            dataKey={chart.key("month")}
            tickFormatter={(value) => value.slice(0, 3)}
            stroke={chart.color("border")}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tickMargin={10}
            stroke={chart.color("border")}
          />
          <Tooltip
            animationDuration={100}
            cursor={false}
            content={<Chart.Tooltip />}
          />
          <Legend content={<Chart.Legend interaction="hover" />} />
          {chart.series.map((item) => (
            <Line
              key={item.name}
              isAnimationActive={false}
              dataKey={chart.key(item.name)}
              stroke={chart.color(item.color)}
              strokeWidth={2}
              fill={chart.color("bg")}
              opacity={chart.getSeriesOpacity(item.name)}
            />
          ))}
        </LineChart>
      </Chart.Root>
    </Container>
  )
}

const Container = (props: React.PropsWithChildren) => {
  const { children } = props
  return (
    <VStack pos="relative" gap="4">
      {children}
      <HStack
        textStyle="xs"
        bottom="1"
        color="teal.fg"
        animation="slide-to-top 1s infinite"
      >
        Hover on "mac" <LuArrowUp />
      </HStack>
    </VStack>
  )
}
```

---

## Colors and theming

All chart colors accept IodisUI color tokens or plain CSS colors:

| Kind                                         | Example                                     |
| -------------------------------------------- | ------------------------------------------- |
| Semantic tokens (respond to light/dark mode) | `teal.solid`, `blue.subtle`, `border.muted` |
| Palette steps                                | `blue.500`                                  |
| Raw CSS                                      | `#3b82f6`, `hsl(210, 100%, 56%)`            |

Use `chart.color(token)` to resolve a token to a CSS value wherever Recharts
needs a string (`fill`, `stroke`, the `stroke` of `CartesianGrid`). Semantic
tokens keep the chart readable in dark mode.

---

## All examples

Every example that `get_component_example` returns for the chart components.
Pick the closest one, then adapt the data and the series.

<!-- examples of get_component_example: bar-list bar-segment bar-chart line-chart area-chart pie-chart donut-chart radar-chart radial-chart scatter-chart sparkline; generated, do not edit -->

| Component       | Examples                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `bar-list`      | `bar-list-ascending`, `bar-list-basic`, `bar-list-with-formatter`, `bar-list-with-label`, `bar-list-with-link`, `bar-list-with-multi-value`, `bar-list-with-tooltip`                                                                                                                                                                                                                                                                                                                                                                                                      |
| `bar-segment`   | `bar-segment-basic`, `bar-segment-with-bar-size`, `bar-segment-with-legend`, `bar-segment-with-reference`, `bar-segment-with-tooltip`                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `bar-chart`     | `bar-chart-bar-color`, `bar-chart-basic`, `bar-chart-candlestick`, `bar-chart-composition`, `bar-chart-fill-with-value`, `bar-chart-histogram`, `bar-chart-horizontal`, `bar-chart-legend-position`, `bar-chart-multiple`, `bar-chart-percent`, `bar-chart-range`, `bar-chart-rounded`, `bar-chart-stacked-mix`, `bar-chart-stacked`, `bar-chart-with-avatar-ticks`, `bar-chart-with-bar-label`, `bar-chart-with-formatter`, `bar-chart-with-no-gap`, `bar-chart-with-reference-lines`                                                                                    |
| `line-chart`    | `line-chart-axes-label`, `line-chart-basic`, `line-chart-biaxial`, `line-chart-composition`, `line-chart-custom-tooltip`, `line-chart-legend-interaction`, `line-chart-multiple`, `line-chart-no-dots`, `line-chart-start-end-tick`, `line-chart-value-formatter`, `line-chart-with-custom-dot`, `line-chart-with-dashed`, `line-chart-with-gradient`, `line-chart-with-nulls`, `line-chart-with-point-label`, `line-chart-with-reference-point`, `line-chart-with-series-label`, `line-chart-with-stroke-width`, `line-chart-with-types`, `line-chart-with-value-domain` |
| `area-chart`    | `area-chart-basic`, `area-chart-fill-with-value`, `area-chart-percent`, `area-chart-signed`, `area-chart-with-axis-label`, `area-chart-with-dashed-area`, `area-chart-with-dots`, `area-chart-with-gradient`, `area-chart-with-nulls`, `area-chart-with-point-label`, `area-chart-with-reference-area`, `area-chart-with-reference-lines`, `area-chart-with-types`, `area-chart-with-value-axis`                                                                                                                                                                          |
| `pie-chart`     | `pie-chart-basic`, `pie-chart-no-stroke`, `pie-chart-with-label-inside`, `pie-chart-with-label-outside`, `pie-chart-with-legend`, `pie-chart-with-point-label`, `pie-chart-with-start-angle`, `pie-chart-with-tooltip`                                                                                                                                                                                                                                                                                                                                                    |
| `donut-chart`   | `donut-chart-basic`, `donut-chart-with-angle-padding`, `donut-chart-with-centered-text`, `donut-chart-with-detached-segment`, `donut-chart-with-other-label`, `donut-chart-with-point-label`, `donut-chart-with-start-and-end-angle`                                                                                                                                                                                                                                                                                                                                      |
| `radar-chart`   | `radar-chart-basic`, `radar-chart-lines-only`, `radar-chart-multiple`, `radar-chart-with-circle-grid`, `radar-chart-with-dots`, `radar-chart-with-filled-grid`, `radar-chart-with-point-label`, `radar-chart-with-tooltip`                                                                                                                                                                                                                                                                                                                                                |
| `radial-chart`  | `radial-chart-basic`, `radial-chart-with-label`, `radial-chart-with-legend`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `scatter-chart` | `scatter-chart-basic`, `scatter-chart-connect-dots`, `scatter-chart-legend`, `scatter-chart-multiple`, `scatter-chart-trend-line`                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `sparkline`     | `sparkline-bar-chart`, `sparkline-basic`, `sparkline-composition-stat`, `sparkline-composition-stock`, `sparkline-line-chart`, `sparkline-with-gradient`, `sparkline-with-interaction`, `sparkline-with-reference`                                                                                                                                                                                                                                                                                                                                                        |

<!-- end of the generated table -->

---

## Output format

When building chart components:

1. Start from the closest example (`get_component_example`); keep its structure,
   change the data and the series
2. Every Recharts chart has `responsive`, and `Chart.Root` has a height or a
   size
3. Imports from `@iodis-ui/charts` and `recharts`, complete and runnable
4. Use semantic tokens (`chart.color("border.muted")`) for grid lines and axes
   so they respect dark mode
5. Include a `Tooltip` with `<Chart.Tooltip />`: it is almost always wanted
6. Note the install command if the project does not have `@iodis-ui/charts` yet
