"""
Storage abstraction.

The routers and services only ever talk to this interface, never to
google-cloud-storage or boto3 directly. That's what lets STORAGE_PROVIDER
switch between GCS and S3 with zero changes anywhere else in the app,
and it's what makes the routers testable with a fake in-memory client.
"""
from abc import ABC, abstractmethod
from typing import Any


class StorageError(Exception):
    """Raised for any underlying storage failure (network, permissions, etc.)."""


class FileNotFoundInStorageError(Exception):
    """Raised when a requested object key does not exist in the bucket."""


class StorageClient(ABC):
    @abstractmethod
    def upload_json(self, key: str, data: dict[str, Any]) -> None:
        """Upload a JSON-serializable dict to the bucket under `key`."""

    @abstractmethod
    def list_files(self) -> list[dict[str, Any]]:
        """Return [{name, size, created_at}] for every object in the bucket,
        ordered by creation time descending. Must use the SDK's native
        listing call (no reading objects just to check existence)."""

    @abstractmethod
    def get_json(self, key: str) -> dict[str, Any]:
        """Return the parsed JSON content of `key`. Raises
        FileNotFoundInStorageError if it doesn't exist."""
