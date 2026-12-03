"""Fetch, parse and save one day of menus (used by the CLI and the cron job)."""

from collections.abc import Callable, Sequence
from datetime import date

from app.core.halls import Hall
from app.services.ingestion.models import IngestionReport
from app.services.ingestion.parse import parse_hall_page
from app.services.ingestion.upsert import record_run, upsert_menu_items


def ingest_day(
    service_date: date,
    halls: Sequence[Hall],
    get_html: Callable[[Hall], str | None],
    write: bool,
    log: Callable[[str], None] = lambda _message: None,
) -> IngestionReport:
    """Parse each hall's page for service_date and save it if write is True.

    get_html returns the page html, or None if there isn't one. If one hall fails
    we just warn and keep going so the other halls still get loaded.
    """
    report = IngestionReport()
    items = []
    for hall in halls:
        try:
            html = get_html(hall)
        except Exception as exc:
            report.warnings.append(f"{hall.name}: could not fetch ({exc})")
            continue
        if html is None:
            report.warnings.append(f"{hall.name}: no page for {service_date}")
            continue
        report.pages_fetched += 1
        hall_items = parse_hall_page(html, hall.slug, service_date)
        if not hall_items:
            report.warnings.append(f"{hall.name}: no dishes listed for {service_date}")
        report.items_parsed += len(hall_items)
        items.extend(hall_items)
        log(f"{hall.name}: {len(hall_items)} items")

    if write:
        if not items:
            report.errors.append(f"No dishes found for {service_date}; nothing written.")
        else:
            upsert_menu_items(items, report)
        record_run(report, "failed" if report.errors else "partial" if report.warnings else "success")
    return report
