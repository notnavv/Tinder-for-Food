"""Menu ingestion command.

Default is SAFE: reads saved HTML from data/raw/ and writes nothing.

    # Parse saved pages (from inspect_menu_structure --save-html), print results
    python -m scripts.ingest_menus --date 2026-10-15

    # Also write to Supabase
    python -m scripts.ingest_menus --date 2026-10-15 --write

    # Live fetch (needs ALLOW_UCLA_SCRAPING=true in backend/.env as well)
    python -m scripts.ingest_menus --date 2026-10-15 --allow-network --write

Do NOT schedule this to run unattended until the team lead confirms UCLA
permission.
"""

import argparse
import sys
from datetime import date
from pathlib import Path

from app.core.halls import DINING_HALLS
from app.services.ingestion.fetch import PoliteFetcher, ScrapingDisabledError
from app.services.ingestion.run import ingest_day

RAW_DIR = Path(__file__).resolve().parents[2] / "data" / "raw"


def main() -> int:
    parser = argparse.ArgumentParser(description="Ingest UCLA dining menus")
    parser.add_argument("--date", type=date.fromisoformat, required=True, help="YYYY-MM-DD")
    parser.add_argument("--hall", choices=[h.slug for h in DINING_HALLS], help="Only this hall")
    parser.add_argument("--allow-network", action="store_true", help="Fetch live pages (gated)")
    parser.add_argument("--write", action="store_true", help="Write to Supabase (default: dry run)")
    args = parser.parse_args()

    halls = [h for h in DINING_HALLS if args.hall in (None, h.slug)]

    fetcher = None
    if args.allow_network:
        try:
            fetcher = PoliteFetcher(allow_network=True)
        except ScrapingDisabledError as e:
            print(f"Refusing to fetch: {e}", file=sys.stderr)
            return 2

    def get_html(hall):
        if fetcher:
            return fetcher.get(f"{hall.source_url}?date={args.date}")
        saved = RAW_DIR / f"{hall.slug}_{args.date}.html"
        return saved.read_text(encoding="utf-8") if saved.exists() else None

    report = ingest_day(args.date, halls, get_html, write=args.write, log=print)
    if args.write and not report.errors:
        print(f"Created {report.foods_created} foods; upserted {report.appearances_upserted} appearances.")
    elif not args.write:
        print("Dry run: nothing written. Pass --write to save to Supabase.")

    for w in report.warnings:
        print(f"WARNING: {w}", file=sys.stderr)
    for error in report.errors:
        print(f"ERROR: {error}", file=sys.stderr)
    return 1 if report.errors else 0


if __name__ == "__main__":
    sys.exit(main())
