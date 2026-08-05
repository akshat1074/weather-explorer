import json
from typing import Any

import boto3
from botocore.exceptions import ClientError

from app.storage.base import FileNotFoundInStorageError, StorageClient, StorageError


class S3StorageClient(StorageClient):
    def __init__(
        self,
        bucket_name: str,
        region: str,
        access_key_id: str = "",
        secret_access_key: str = "",
    ):
        # If access_key_id/secret_access_key are provided (local dev, read
        # from our own Settings/.env), pass them explicitly - our .env is
        # parsed by pydantic-settings, not exported to the real OS
        # environment, so boto3's own env-var lookup would never see them.
        # If they're blank (e.g. on App Runner/Lambda with an attached IAM
        # role), fall back to boto3's default credential chain by not
        # passing the keys at all.
        client_kwargs = {"region_name": region}
        if access_key_id and secret_access_key:
            client_kwargs["aws_access_key_id"] = access_key_id
            client_kwargs["aws_secret_access_key"] = secret_access_key
        self._client = boto3.client("s3", **client_kwargs)
        self._bucket_name = bucket_name

    def upload_json(self, key: str, data: dict[str, Any]) -> None:
        try:
            self._client.put_object(
                Bucket=self._bucket_name,
                Key=key,
                Body=json.dumps(data).encode("utf-8"),
                ContentType="application/json",
            )
        except ClientError as exc:
            raise StorageError(str(exc)) from exc

    def list_files(self) -> list[dict[str, Any]]:
        try:
            files: list[dict[str, Any]] = []
            paginator = self._client.get_paginator("list_objects_v2")
            for page in paginator.paginate(Bucket=self._bucket_name):
                for obj in page.get("Contents", []):
                    files.append(
                        {
                            "name": obj["Key"],
                            "size": obj["Size"],
                            "created_at": obj["LastModified"].isoformat(),
                        }
                    )
            files.sort(key=lambda f: f["created_at"], reverse=True)
            return files
        except ClientError as exc:
            raise StorageError(str(exc)) from exc

    def get_json(self, key: str) -> dict[str, Any]:
        try:
            response = self._client.get_object(Bucket=self._bucket_name, Key=key)
            content = response["Body"].read().decode("utf-8")
            return json.loads(content)
        except ClientError as exc:
            error_code = exc.response.get("Error", {}).get("Code", "")
            if error_code in ("NoSuchKey", "404"):
                raise FileNotFoundInStorageError(key) from exc
            raise StorageError(str(exc)) from exc