import { useState } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ApiError, storeWeatherData } from "@/lib/api";
import { Loader2, Radio } from "lucide-react";

interface InputPanelProps {
  onStored: (fileName: string) => void;
}

const todayISO = () => new Date().toISOString().slice(0, 10);

export function InputPanel({ onStored }: InputPanelProps) {
  const [latitude, setLatitude] = useState("40.7128");
  const [longitude, setLongitude] = useState("-74.0060");
  const [startDate, setStartDate] = useState("2024-06-01");
  const [endDate, setEndDate] = useState("2024-06-10");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastFile, setLastFile] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLastFile(null);

    const lat = parseFloat(latitude);
    const lon = parseFloat(longitude);
    if (Number.isNaN(lat) || lat < -90 || lat > 90) {
      setError("Latitude must be a number between -90 and 90.");
      return;
    }
    if (Number.isNaN(lon) || lon < -180 || lon > 180) {
      setError("Longitude must be a number between -180 and 180.");
      return;
    }
    if (!startDate || !endDate || startDate > endDate) {
      setError("Start date must be on or before end date.");
      return;
    }
    const days =
      (new Date(endDate).getTime() - new Date(startDate).getTime()) / 86_400_000 + 1;
    if (days > 31) {
      setError("Date range cannot exceed 31 days.");
      return;
    }

    setLoading(true);
    try {
      const result = await storeWeatherData({
        latitude: lat,
        longitude: lon,
        start_date: startDate,
        end_date: endDate,
      });
      setLastFile(result.file);
      onStored(result.file);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="animate-rise">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Radio className="h-4 w-4 text-thermal-cool" />
          <span className="label-eyebrow">Station Log · 01</span>
        </div>
        <CardTitle>Fetch &amp; store a reading</CardTitle>
        <CardDescription>
          Pull daily temperature history from Open-Meteo and archive the raw record.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="latitude">Latitude</Label>
            <Input
              id="latitude"
              inputMode="decimal"
              value={latitude}
              onChange={(e) => setLatitude(e.target.value)}
              placeholder="-90 to 90"
            />
          </div>
          <div>
            <Label htmlFor="longitude">Longitude</Label>
            <Input
              id="longitude"
              inputMode="decimal"
              value={longitude}
              onChange={(e) => setLongitude(e.target.value)}
              placeholder="-180 to 180"
            />
          </div>
          <div>
            <Label htmlFor="start-date">Start date</Label>
            <Input
              id="start-date"
              type="date"
              max={todayISO()}
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="end-date">End date</Label>
            <Input
              id="end-date"
              type="date"
              max={todayISO()}
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>

          <div className="sm:col-span-2 flex flex-wrap items-center gap-3 pt-1">
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {loading ? "Fetching…" : "Fetch & store data"}
            </Button>
            <span className="text-xs text-atmosphere-500">Max range: 31 days</span>
          </div>

          {error && (
            <div className="sm:col-span-2">
              <Badge variant="error" className="w-full justify-start py-2 px-3 text-xs normal-case">
                {error}
              </Badge>
            </div>
          )}
          {lastFile && !error && (
            <div className="sm:col-span-2">
              <Badge variant="success" className="w-full justify-start py-2 px-3 text-xs normal-case">
                Stored as {lastFile}
              </Badge>
            </div>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
