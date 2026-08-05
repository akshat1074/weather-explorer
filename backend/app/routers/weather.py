from fastapi import APIRouter, HTTPException

from app.schemas.weather import (
    FileMetadata,
    ListFilesResponse,
    StoreWeatherRequest,
    StoreWeatherResponse,
)
from app.services.weather_service import (
    OpenMeteoError,
    build_object_key,
    fetch_historical_weather,
)
from app.storage.base import FileNotFoundInStorageError, StorageError
from app.storage.factory import get_storage_client

router = APIRouter()


@router.post("/store-weather-data", response_model=StoreWeatherResponse)
async def store_weather_data(payload: StoreWeatherRequest):
    # Field-level validation (lat/lon bounds, date ordering, 31-day cap) is
    # already enforced by the Pydantic model before we get here - FastAPI
    # turns those failures into 422s automatically.
    try:
        raw_data = await fetch_historical_weather(
            payload.latitude, payload.longitude, payload.start_date, payload.end_date
        )
    except OpenMeteoError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    key = build_object_key(
        payload.latitude, payload.longitude, payload.start_date, payload.end_date
    )

    try:
        storage_client = get_storage_client()
        storage_client.upload_json(key, raw_data)
    except StorageError as exc:
        raise HTTPException(
            status_code=500, detail=f"Failed to store file: {exc}"
        ) from exc

    return StoreWeatherResponse(status="ok", file=key)


@router.get("/list-weather-files", response_model=ListFilesResponse)
def list_weather_files():
    try:
        storage_client = get_storage_client()
        files = storage_client.list_files()
    except StorageError as exc:
        raise HTTPException(
            status_code=500, detail=f"Failed to list files: {exc}"
        ) from exc

    return ListFilesResponse(files=[FileMetadata(**f) for f in files])


@router.get("/weather-file-content/{file_name}")
def get_weather_file_content(file_name: str):
    try:
        storage_client = get_storage_client()
        content = storage_client.get_json(file_name)
    except FileNotFoundInStorageError:
        raise HTTPException(status_code=404, detail="not found")
    except StorageError as exc:
        raise HTTPException(
            status_code=500, detail=f"Failed to read file: {exc}"
        ) from exc

    return content
