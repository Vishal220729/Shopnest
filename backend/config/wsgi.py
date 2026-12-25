import os
from pathlib import Path
from django.core.wsgi import get_wsgi_application

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
application = get_wsgi_application()


def _bootstrap_vercel_sqlite():
    """On Vercel serverless cold start (without DATABASE_URL), auto-migrate & seed /tmp SQLite once."""
    if not os.getenv("VERCEL"):
        return
    if os.getenv("DATABASE_URL") or os.getenv("POSTGRES_URL"):
        return

    from django.conf import settings
    from django.core.management import call_command

    db_path = Path(settings.DATABASES["default"]["NAME"])
    marker = db_path.parent / ".shopnest_seeded_v1"
    if db_path.exists() and marker.exists():
        return

    call_command("migrate", "--noinput", verbosity=0)
    for cmd in (
        "seed",
        "seed_tn_restaurants",
        "seed_tn_more",
        "seed_tn_cities",
        "update_shop_images",
        "seed_restaurant_logins",
    ):
        call_command(cmd, verbosity=0)
    marker.write_text("ok", encoding="utf-8")


try:
    _bootstrap_vercel_sqlite()
except Exception as exc:
    print(f"[SHOPNEST bootstrap warning] {exc}")
