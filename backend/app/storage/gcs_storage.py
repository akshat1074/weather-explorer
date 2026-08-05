import json
from typing import Any

from google.api_core.exceptions import GoogleAPIError, NotFound
from google.cloud import storage

from app.storage.base import FileNotFoundInStorageError, StorageClient, StorageError


class GCSStorageClient(StorageClient):
    def __init__(self, bucket_name: str):
        # google-cloud-storage picks up credentials automatically from
        # GOOGLE_APPLICATION_CREDENTIALS locally, or from the attached
        # service account when running on Cloud Run - no extra code needed.
        self._client = storage.Client()
        self._bucket_name = bucket_name

    def upload_json(self, key: str, data: dict[str, Any]) -> None:
        try:
            bucket = self._client.bucket(self._bucket_name)
            blob = bucket.blob(key)
            blob.upload_from_string(
                json.dumps(data), content_type="application/json"
            )
        except GoogleAPIError as exc:
            raise StorageError(str(exc)) from exc

    def list_files(self) -> list[dict[str, Any]]:
        try:
            blobs = self._client.list_blobs(self._bucket_name)
            files = [
                {
                    "name": blob.name,
                    "size": blob.size or 0,
                    "created_at": blob.time_created.isoformat()
                    if blob.time_created
                    else "",
                }
                for blob in blobs
            ]
            files.sort(key=lambda f: f["created_at"], reverse=True)
            return files
        except GoogleAPIError as exc:
            raise StorageError(str(exc)) from exc

    def get_json(self, key: str) -> dict[str, Any]:
        try:
            bucket = self._client.bucket(self._bucket_name)
            blob = bucket.blob(key)
            content = blob.download_as_text()
            return json.loads(content)
        except NotFound as exc:
            raise FileNotFoundInStorageError(key) from exc
        except GoogleAPIError as exc:
            raise StorageError(str(exc)) from exc
