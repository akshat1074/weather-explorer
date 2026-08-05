import { useState, useMemo } from "react";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { OpenMeteoDaily } from "@/lib/api";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface WeatherTableProps {
  daily: OpenMeteoDaily;
}

const PAGE_SIZES = [10, 20, 50] as const;

export function WeatherTable({ daily }: WeatherTableProps) {
  const [pageSize, setPageSize] = useState<(typeof PAGE_SIZES)[number]>(10);
  const [page, setPage] = useState(0);

  const rows = useMemo(
    () =>
      daily.time.map((date, i) => ({
        date,
        max: daily.temperature_2m_max[i],
        min: daily.temperature_2m_min[i],
        feelsMax: daily.apparent_temperature_max[i],
        feelsMin: daily.apparent_temperature_min[i],
      })),
    [daily]
  );

  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const safePage = Math.min(page, pageCount - 1);
  const visibleRows = rows.slice(safePage * pageSize, safePage * pageSize + pageSize);

  return (
    <div className="space-y-3">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Max °C</TableHead>
            <TableHead>Min °C</TableHead>
            <TableHead>Feels max °C</TableHead>
            <TableHead>Feels min °C</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {visibleRows.map((row) => (
            <TableRow key={row.date}>
              <TableCell className="text-cloud-300">{row.date}</TableCell>
              <TableCell className="text-thermal-warm">{row.max?.toFixed(1)}</TableCell>
              <TableCell className="text-thermal-cool">{row.min?.toFixed(1)}</TableCell>
              <TableCell>{row.feelsMax?.toFixed(1)}</TableCell>
              <TableCell>{row.feelsMin?.toFixed(1)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <span className="label-eyebrow">Rows</span>
          {PAGE_SIZES.map((size) => (
            <button
              key={size}
              onClick={() => {
                setPageSize(size);
                setPage(0);
              }}
              className={`rounded-md px-2 py-1 font-mono transition-colors ${
                pageSize === size
                  ? "bg-thermal-warm text-atmosphere-950"
                  : "bg-atmosphere-700 text-cloud-300 hover:bg-atmosphere-600"
              }`}
            >
              {size}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 font-mono text-atmosphere-500">
          <Button
            variant="ghost"
            size="icon"
            disabled={safePage === 0}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span>
            {safePage + 1} / {pageCount}
          </span>
          <Button
            variant="ghost"
            size="icon"
            disabled={safePage >= pageCount - 1}
            onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
