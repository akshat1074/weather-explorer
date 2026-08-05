import { useEffect, useState, useCallback } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ApiError, FileMetadata, listWeatherFiles } from "@/lib/api";
import { Archive, RefreshCw, FileJson } from "lucide-react";
import { cn } from "@/lib/utils";

interface FileListProps {
  selectedFile: string | null;
  onSelectFile: (fileName: string) => void;
  refreshToken: number;
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(iso: string) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function FileList({ selectedFile, onSelectFile, refreshToken }: FileListProps) {
  const [files, setFiles] = useState<FileMetadata[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await listWeatherFiles();
      setFiles(res.files);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not reach the archive.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load, refreshToken]);

  return (
    <Card className="animate-rise flex h-full flex-col">
      <CardHeader className="flex-row items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <Archive className="h-4 w-4 text-thermal-warm" />
            <span className="label-eyebrow">Station Log · 02</span>
          </div>
          <CardTitle className="mt-1">Archive</CardTitle>
          <CardDescription>Every reading stored in the bucket.</CardDescription>
        </div>
        <Button variant="ghost" size="icon" onClick={load} aria-label="Refresh archive">
          <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
        </Button>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden">
        {error && (
          <p className="text-sm text-red-400">{error}</p>
        )}
        {!error && loading && files.length === 0 && (
          <ul className="space-y-2">
            {[...Array(4)].map((_, i) => (
              <li key={i} className="h-11 animate-pulse rounded-lg bg-atmosphere-700/60" />
            ))}
          </ul>
        )}
        {!error && !loading && files.length === 0 && (
          <div className="rounded-lg border border-dashed border-atmosphere-600 p-6 text-center">
            <p className="text-sm text-atmosphere-500">
              No readings archived yet. Fetch one above to see it here.
            </p>
          </div>
        )}
        {files.length > 0 && (
          <ul className="max-h-[420px] space-y-1.5 overflow-y-auto pr-1">
            {files.map((f) => (
              <li key={f.name}>
                <button
                  onClick={() => onSelectFile(f.name)}
                  className={cn(
                    "flex w-full items-center justify-between gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors",
                    selectedFile === f.name
                      ? "border-thermal-cool/50 bg-thermal-cool/10"
                      : "border-transparent bg-atmosphere-900/60 hover:border-atmosphere-600"
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <FileJson className="h-3.5 w-3.5 shrink-0 text-atmosphere-500" />
                    <span className="truncate font-mono text-xs text-cloud-100">{f.name}</span>
                  </span>
                  <span className="shrink-0 text-right font-mono text-[11px] text-atmosphere-500">
                    <div>{formatBytes(f.size)}</div>
                    <div>{formatDate(f.created_at)}</div>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
