import re
from datetime import date

from app.services.weather_service import build_object_key


def test_object_key_format():
    key = build_object_key(40.7128, -74.006, date(2024, 1, 1), date(2024, 1, 10))
    pattern = (
        r"^weather_40\.7128_-74\.0060_2024-01-01_2024-01-10_"
        r"\d{8}T\d{6}Z\.json$"
    )
    assert re.match(pattern, key), key
