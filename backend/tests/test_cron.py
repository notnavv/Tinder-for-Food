from datetime import date

from app.api import cron
from app.core.config import get_settings
from app.services.ingestion.models import IngestionReport


def _set(monkeypatch, **env):
    for key, value in env.items():
        monkeypatch.setenv(key, value)
    get_settings.cache_clear()


def test_cron_is_off_without_a_secret(client, monkeypatch):
    _set(monkeypatch, CRON_SECRET="")
    assert client.get("/cron/ingest-menus").status_code == 503


def test_cron_rejects_a_wrong_secret(client, monkeypatch):
    _set(monkeypatch, CRON_SECRET="right", ALLOW_UCLA_SCRAPING="true")
    assert client.get("/cron/ingest-menus").status_code == 401
    assert client.get("/cron/ingest-menus", headers={"Authorization": "Bearer wrong"}).status_code == 401


def test_cron_respects_the_scraping_switch(client, monkeypatch):
    _set(monkeypatch, CRON_SECRET="right", ALLOW_UCLA_SCRAPING="false")
    assert client.get("/cron/ingest-menus", headers={"Authorization": "Bearer right"}).status_code == 503


def test_cron_ingests_tomorrow_for_every_hall(client, monkeypatch):
    _set(monkeypatch, CRON_SECRET="right", ALLOW_UCLA_SCRAPING="true")
    calls = {}

    def fake_ingest(day, halls, get_html, write):
        calls.update(day=day, halls=[h.slug for h in halls], write=write)
        return IngestionReport(pages_fetched=len(halls))

    monkeypatch.setattr(cron, "ingest_day", fake_ingest)
    response = client.get("/cron/ingest-menus", headers={"Authorization": "Bearer right"})
    assert response.status_code == 200
    assert calls["write"] is True
    assert len(calls["halls"]) == 10 and "bruin-plate" in calls["halls"] and "the-study" in calls["halls"]
    assert calls["day"] > date(2026, 1, 1)
    assert response.json()["service_date"] == calls["day"].isoformat()
