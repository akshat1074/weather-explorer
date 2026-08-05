import { useState } from "react";
import { InputPanel } from "@/components/InputPanel";
import { FileList } from "@/components/FileList";
import { WeatherChart } from "@/components/WeatherChart";
import { WeatherTable } from "@/components/WeatherTable";
import { ThermalRibbon } from "@/components/ThermalRibbon";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ApiError, getWeatherFileContent, WeatherFileContent } from "@/lib/api";
import { CloudSun, Loader2 } from "lucide-react";

export default function App() {
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [content, setContent] = useState<WeatherFileContent | null>(null);
  const [loadingContent, setLoadingContent] = useState(false);
  const [contentError, setContentError] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState(0);

  const loadFile = async (fileName: string) => {
    setSelectedFile(fileName);
    setContent(null);
    setContentError(null);
    setLoadingContent(true);
    try {
      const data = await getWeatherFileContent(fileName);
      setContent(data);
    } catch (err) {
      setContentError(
        err instanceof ApiError ? err.message : "Could not load that file."
      );
    } finally {
      setLoadingContent(false);
    }
  };

  const handleStored = (fileName: string) => {
    setRefreshToken((t) => t + 1);
    loadFile(fileName);
  };

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <header className="relative mx-4 mt-4 overflow-hidden rounded-2xl border border-atmosphere-700 sm:mx-8 sm:mt-8">
        <ThermalRibbon />
        <div className="relative z-10 px-6 py-14 sm:px-12 sm:py-20">
          <div className="flex items-center gap-2 text-cloud-100">
            <CloudSun className="h-5 w-5 text-thermal-warm" />
            <span className="label-eyebrow text-cloud-300">Weather Explorer</span>
          </div>
          <h1 className="mt-4 max-w-2xl font-display text-4xl font-semibold leading-tight text-cloud-100 sm:text-5xl">
            Read the sky.
            <br />
            <span className="bg-gradient-to-r from-thermal-cool to-thermal-warm bg-clip-text text-transparent">
              Store the data.
            </span>
          </h1>
          <p className="mt-4 max-w-lg text-sm text-cloud-300 sm:text-base">
            Pull historical daily temperature readings for any coordinate, archive
            the raw record to cloud storage, and chart the max/min spread — all
            from one instrument panel.
          </p>
        </div>
      </header>

      {/* Dashboard */}
      <main className="mx-4 mt-8 grid grid-cols-1 gap-6 pb-16 sm:mx-8 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-2">
          <InputPanel onStored={handleStored} />
          <FileList
            selectedFile={selectedFile}
            onSelectFile={loadFile}
            refreshToken={refreshToken}
          />
        </div>

        <div className="lg:col-span-3">
          <Card className="animate-rise h-full">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="label-eyebrow">Station Log · 03</span>
                  <CardTitle className="mt-1">Reading detail</CardTitle>
                  <CardDescription>
                    {selectedFile ?? "Select a file from the archive to visualize it."}
                  </CardDescription>
                </div>
                {content && (
                  <Badge variant="cool">
                    {content.latitude.toFixed(2)}°, {content.longitude.toFixed(2)}°
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {!selectedFile && (
                <div className="rounded-lg border border-dashed border-atmosphere-600 p-10 text-center">
                  <p className="text-sm text-atmosphere-500">
                    Nothing selected yet. Fetch a new reading or pick one from the
                    archive on the left.
                  </p>
                </div>
              )}

              {selectedFile && loadingContent && (
                <div className="flex items-center gap-2 py-10 text-atmosphere-500">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="text-sm">Loading {selectedFile}…</span>
                </div>
              )}

              {selectedFile && contentError && (
                <Badge variant="error" className="w-full justify-start py-2 px-3 text-xs normal-case">
                  {contentError}
                </Badge>
              )}

              {content && !loadingContent && !contentError && (
                <>
                  <WeatherChart daily={content.daily} />
                  <WeatherTable daily={content.daily} />
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </main>

      <footer className="mx-4 pb-8 text-center text-xs text-atmosphere-500 sm:mx-8">
        Data sourced from Open-Meteo Historical Weather API.
      </footer>
    </div>
  );
}
