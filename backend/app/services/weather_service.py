from datetime import date, datetime, timezone

import httpx

from app.config import get_settings

DAILY_VARIABLES = [
    "temperature_2m_max",
    "temperature_2m_min",
    "apparent_temperature_max",
    "apparent_temperature_min",
]


class OpenMeteoError(Exception):
    """Raised when the upstream Open-Meteo API can't fulfil the request."""


async def fetch_historical_weather(
    latitude: float, longitude: float, start_date: date, end_date: date
) -> dict:
    settings = get_settings()
    params = {
        "latitude": latitude,
        "longitude": longitude,
        "start_date": start_date.isoformat(),
        "end_date": end_date.isoformat(),
        "daily": ",".join(DAILY_VARIABLES),
        "timezone": "auto",
    }
    async with httpx.AsyncClient(timeout=20.0) as client:
        try:
            response = await client.get(settings.open_meteo_archive_url, params=params)
        except httpx.RequestError as exc:
            raise OpenMeteoError(f"Could not reach Open-Meteo: {exc}") from exc

    if response.status_code != 200:
        # Open-Meteo puts a human-readable reason in the body on 4xx (e.g.
        # "latitude must be in range of -90 to 90") - surface it directly.
        try:
            reason = response.json().get("reason", response.text)
        except ValueError:
            reason = response.text
        raise OpenMeteoError(f"Open-Meteo request failed: {reason}")

    return response.json()


def build_object_key(
    latitude: float, longitude: float, start_date: date, end_date: date
) -> str:
    """
    weather_<lat>_<lon>_<start>_<end>_<timestamp>.json

    Coordinates are formatted with a fixed 4-decimal precision so filenames
    are predictable and sortable, and the timestamp guarantees uniqueness
    when the same location/range is fetched more than once.
    """
    timestamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    lat_str = f"{latitude:.4f}"
    lon_str = f"{longitude:.4f}"
    return (
        f"weather_{lat_str}_{lon_str}_{start_date.isoformat()}_"
        f"{end_date.isoformat()}_{timestamp}.json"
    )
