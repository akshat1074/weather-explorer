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


# --- AWS Lambda entrypoint -----------------------------------------------
# Only relevant when deployed behind Lambda + API Gateway; local `uvicorn`
# and Cloud Run both run `app` directly and never touch this.


async def _normalize_empty_path(scope, receive, send):
    # Mangum strips the API Gateway stage/function-name prefix from the
    # path before handing off to the ASGI app. When a request targets
    # exactly that prefix (e.g. the bare backend root), stripping leaves
    # an empty string rather than "/", which Starlette doesn't match to
    # any route. This shim runs before the app and normalizes that one case.
    if scope["type"] == "http" and scope["path"] == "":
        scope = dict(scope)
        scope["path"] = "/"
    await app(scope, receive, send)


# api_gateway_base_path matches this project's specific API Gateway setup:
# Lambda's "Add trigger" quick-create names the auto-generated route after
# the function name and puts it behind a stage literally called "default"
# (not the implicit $default), so both segments show up in the path Mangum
# receives and need to be stripped.
handler = Mangum(_normalize_empty_path, api_gateway_base_path="/default/weather-explorer-api")