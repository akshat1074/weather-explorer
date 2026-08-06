from functools import lru_cache

from app.config import get_settings
from app.storage.base import StorageClient


@lru_cache
def get_storage_client() -> StorageClient:
    """
    Returns a singleton storage client chosen by STORAGE_PROVIDER.
    Cached so we don't reconnect to GCS/S3 on every request - both SDKs
    are fine to reuse across requests within one process.
    """
    settings = get_settings()

    if settings.storage_provider == "gcs":
        from app.storage.gcs_storage import GCSStorageClient

        return GCSStorageClient(bucket_name=settings.gcs_bucket_name)

    if settings.storage_provider == "s3":
        from app.storage.s3_storage import S3StorageClient

        return S3StorageClient(
            bucket_name=settings.aws_bucket_name,
            region=settings.aws_bucket_region,
            access_key_id=settings.s3_local_access_key_id,
            secret_access_key=settings.s3_local_secret_access_key,
        )

    raise ValueError(f"Unknown STORAGE_PROVIDER: {settings.storage_provider!r}")