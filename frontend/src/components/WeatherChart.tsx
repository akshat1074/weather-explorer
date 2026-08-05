import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { OpenMeteoDaily } from "@/lib/api";

interface WeatherChartProps {
  daily: OpenMeteoDaily;
}

export function WeatherChart({ daily }: WeatherChartProps) {
  const data = daily.time.map((date, i) => ({
    date: date.slice(5), // MM-DD, keeps axis labels compact
    max: daily.temperature_2m_max[i],
    min: daily.temperature_2m_min[i],
    feelsMax: daily.apparent_temperature_max[i],
    feelsMin: daily.apparent_temperature_min[i],
  }));

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
          <CartesianGrid stroke="#1B2740" strokeDasharray="3 5" vertical={false} />
          <XAxis
            dataKey="date"
            stroke="#4A5A72"
            tick={{ fontSize: 11, fontFamily: "JetBrains Mono" }}
            tickLine={false}
          />
          <YAxis
            stroke="#4A5A72"
            tick={{ fontSize: 11, fontFamily: "JetBrains Mono" }}
            tickLine={false}
            unit="°"
          />
          <Tooltip
            contentStyle={{
              background: "#121A2B",
              border: "1px solid #2A3B5C",
              borderRadius: 8,
              fontSize: 12,
              fontFamily: "JetBrains Mono",
            }}
            labelStyle={{ color: "#EDF1F7" }}
          />
          <Legend wrapperStyle={{ fontSize: 12, fontFamily: "Inter" }} />
          <Line
            type="monotone"
            dataKey="max"
            name="Max temp"
            stroke="#FF7A45"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
          />
          <Line
            type="monotone"
            dataKey="min"
            name="Min temp"
            stroke="#3FA9F5"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
