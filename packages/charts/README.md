# @iodis-ui/charts

Chart components for IodisUI, built on [Recharts](https://recharts.org).

- `useChart`: chart state, colors from the IodisUI theme and value formatting
- `Chart.Root`, `Chart.Tooltip`, `Chart.Legend`: wrappers for Recharts charts
- `BarList` and `BarSegment`: charts without Recharts

## Installation

The package is not published yet. In this repository it is a workspace package:

```json
{
  "dependencies": {
    "@iodis-ui/charts": "workspace:*",
    "@iodis-ui/react": "workspace:*",
    "recharts": "^3"
  }
}
```

## Usage

```tsx
import { Chart, useChart } from "@iodis-ui/charts"
import { Bar, BarChart, XAxis } from "recharts"

const Demo = () => {
  const chart = useChart({
    data: [
      { month: "Jan", sales: 120 },
      { month: "Feb", sales: 180 },
    ],
    series: [{ name: "sales", color: "teal.solid" }],
  })

  return (
    <Chart.Root chart={chart} maxH="sm">
      <BarChart data={chart.data}>
        <XAxis dataKey={chart.key("month")} />
        {chart.series.map((item) => (
          <Bar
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

More examples are on the docs site (`/docs/charts`).

## License

MIT. See the `LICENSE` file in the repository root.
