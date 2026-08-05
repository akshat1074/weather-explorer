from datetime import date

from pydantic import BaseModel, Field, field_validator


class StoreWeatherRequest(BaseModel):
    latitude: float = Field(..., ge=-90, le=90)
    longitude: float = Field(..., ge=-180, le=180)
    start_date: date
    end_date: date

    @field_validator("end_date")
    @classmethod
    def validate_range(cls, end_date: date, info):
        start_date = info.data.get("start_date")
        if start_date is None:
            # start_date itself failed parsing - let that error surface instead
            return end_date
        if end_date < start_date:
            raise ValueError("end_date must be on or after start_date")
        if (end_date - start_date).days + 1 > 31:
            raise ValueError("date range cannot exceed 31 days")
        return end_date


class StoreWeatherResponse(BaseModel):
    status: str = "ok"
    file: str


class FileMetadata(BaseModel):
    name: str
    size: int
    created_at: str


class ListFilesResponse(BaseModel):
    files: list[FileMetadata]


class ErrorResponse(BaseModel):
    status: str = "error"
    message: str
