"""
Centralized environment configuration.

Everything the app reads from the environment goes through this one
Settings object so there's a single place to see what's configurable,
and so routers/services never call os.environ directly.
"""
from functools import lru_cache
from typing import List, Literal

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    storage_provider: Literal["gcs", "s3"] = "gcs"

    # GCS
    gcs_bucket_name: str = "weather-explorer-bucket"
    google_application_credentials: str = ""

    # S3
    aws_bucket_name: str = "weather-explorer-bucket"
    aws_region: str = "us-east-1"
    aws_access_key_id: str = ""
    aws_secret_access_key: str = ""

    # API
    cors_origins: str = "http://localhost:5173"
    open_meteo_archive_url: str = "https://archive-api.open-meteo.com/v1/archive"

    @property
    def cors_origin_list(self) -> List[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    # lru_cache means the .env file is only parsed once per process,
    # which matters because Cloud Run keeps instances warm between requests.
    return Settings()
