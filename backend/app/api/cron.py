"""Daily menu scrape, called by Vercel Cron (see vercel.json).

Vercel sends "Authorization: Bearer <CRON_SECRET>". Needs CRON_SECRET and
ALLOW_UCLA_SCRAPING=true to be set, otherwise it does nothing.
"""

import hmac
from datetime import datetime, timedelta
from typing import Annotated
from zoneinfo import ZoneInfo

from fastapi import APIRouter, Header, HTTPException, Query, status

from app.core.config import get_settings
from app.core.halls import DINING_HALLS
from app.services.ingestion.fetch import PoliteFetcher, ScrapingDisabledError
from app.services.ingestion.run import ingest_day

router = APIRouter(tags=["cron"], include_in_schema=False)
LOS_ANGELES = ZoneInfo("America/Los_Angeles")


@router.get("/cron/ingest-menus")
def ingest_menus(
    authorization: Annotated[str | None, Header()] = None,
    days_ahead: Annotated[int, Query(ge=0, le=7)] = 1,
) -> dict:
    settings = get_settings()
    if not settings.cron_secret:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "Cron is not configured")
    if not hmac.compare_digest(authorization or "", f"Bearer {settings.cron_secret}"):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Not allowed")
    try:
        fetcher = PoliteFetcher(allow_network=True)
    except ScrapingDisabledError as exc:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, str(exc)) from exc

    day = (datetime.now(LOS_ANGELES) + timedelta(days=days_ahead)).date()
    report = ingest_day(day, DINING_HALLS, lambda hall: fetcher.get(f"{hall.source_url}?date={day}"), write=True)
    return {
        "service_date": day.isoformat(),
        "pages_fetched": report.pages_fetched,
        "items_parsed": report.items_parsed,
        "foods_created": report.foods_created,
        "appearances_upserted": report.appearances_upserted,
        "warnings": report.warnings,
        "errors": report.errors,
    }
