"""
Centralized environment configuration.

Everything the app reads from the environment goes through this one
Settings object so there's a single place to see what's configurable,
and so routers/services never call os.environ directly.
"""
from functools import lru_cache
from typing import List, Literal

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    storage_provider: Literal["gcs", "s3"] = "gcs"

    # GCS
    gcs_bucket_name: str = "weather-explorer-bucket"
    google_application_credentials: str = ""

    # S3
    aws_bucket_name: str = "weather-explorer-bucket"
    # NOTE: intentionally NOT named AWS_REGION. Lambda reserves that key -
    # it's auto-populated with the function's own execution region and
    # can't be set as a regular env var. This is the region the S3
    # *bucket* lives in, which may differ from where the Lambda runs, so
    # it needs its own name regardless.
    aws_bucket_region: str = Field("us-east-1", validation_alias="AWS_BUCKET_REGION")
    # Deliberately NOT named aws_access_key_id / aws_secret_access_key.
    # AWS Lambda auto-injects AWS_ACCESS_KEY_ID/AWS_SECRET_ACCESS_KEY into
    # every function's environment as part of short-lived, role-based
    # credentials that also require AWS_SESSION_TOKEN to be valid. If our
    # own settings used those exact names, pydantic-settings would pick up
    # Lambda's temporary credentials without the session token and hand
    # incomplete/invalid creds to boto3. These names are for LOCAL DEV ONLY
    # (permanent IAM user keys) - on Lambda, leave both unset entirely and
    # let boto3 use the execution role automatically.
    s3_local_access_key_id: str = Field("", validation_alias="S3_LOCAL_ACCESS_KEY_ID")
    s3_local_secret_access_key: str = Field(
        "", validation_alias="S3_LOCAL_SECRET_ACCESS_KEY"
    )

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