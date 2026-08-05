from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from mangum import Mangum

from app.config import get_settings
from app.routers.weather import router as weather_router

app = FastAPI(
    title="Weather Explorer API",
    description="Fetches Open-Meteo historical weather and archives it to cloud storage.",
    version="1.0.0",
)

settings = get_settings()
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(weather_router)


@app.get("/")
def health_check():
    return {"status": "ok", "service": "weather-explorer-api"}


# --- Uniform error shape -----------------------------------------------
# The spec asks for {"status": "error", "message": "..."} on failures.
# These two handlers make sure that shape is used everywhere - both for
# HTTPExceptions we raise ourselves (404s, 5xxs) and for FastAPI's
# built-in 422 request-validation errors (bad lat/lon, bad dates, etc.)
# instead of leaking FastAPI's default {"detail": ...} envelope.


@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    return JSONResponse(
        status_code=exc.status_code,
        content={"status": "error", "message": exc.detail},
    )


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    first_error = exc.errors()[0]
    field = ".".join(str(loc) for loc in first_error["loc"] if loc != "body")
    message = f"{field}: {first_error['msg']}" if field else first_error["msg"]
    return JSONResponse(status_code=400, content={"status": "error", "message": message})
