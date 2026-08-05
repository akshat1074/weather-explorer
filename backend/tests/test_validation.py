from datetime import date

import pytest
from pydantic import ValidationError

from app.schemas.weather import StoreWeatherRequest


def _payload(**overrides):
    base = dict(
        latitude=40.7128,
        longitude=-74.0060,
        start_date=date(2024, 1, 1),
        end_date=date(2024, 1, 10),
    )
    base.update(overrides)
    return base


def test_valid_payload_accepted():
    req = StoreWeatherRequest(**_payload())
    assert req.latitude == 40.7128


@pytest.mark.parametrize("latitude", [90.1, -90.1, 200])
def test_latitude_out_of_range_rejected(latitude):
    with pytest.raises(ValidationError):
        StoreWeatherRequest(**_payload(latitude=latitude))


@pytest.mark.parametrize("longitude", [180.1, -180.1, 500])
def test_longitude_out_of_range_rejected(longitude):
    with pytest.raises(ValidationError):
        StoreWeatherRequest(**_payload(longitude=longitude))


def test_end_before_start_rejected():
    with pytest.raises(ValidationError):
        StoreWeatherRequest(
            **_payload(start_date=date(2024, 1, 10), end_date=date(2024, 1, 1))
        )


def test_range_over_31_days_rejected():
    with pytest.raises(ValidationError):
        StoreWeatherRequest(
            **_payload(start_date=date(2024, 1, 1), end_date=date(2024, 2, 5))
        )


def test_range_exactly_31_days_accepted():
    req = StoreWeatherRequest(
        **_payload(start_date=date(2024, 1, 1), end_date=date(2024, 1, 31))
    )
    assert (req.end_date - req.start_date).days + 1 == 31
