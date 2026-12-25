import os
from django.core.management.base import BaseCommand
from store.models import Restaurant


MAP = {
    "dindigul-thalappakatti": "/images/shops/thalappakatti.jpg",
    "sree-annapoorna-gowrishankar": "/images/shops/annapoorna.jpg",
    "murugan-idli-shop": "/images/shops/murugan-idli.jpg",
    "junior-kuppanna": "/images/shops/junior-kuppanna.jpg",
    "anjappar-chettinad-restaurant": "/images/shops/anjappar.jpg",
    "buhari-hotel-estd-1951": "/images/shops/buhari.webp",
    "sangeetha-veg-restaurant": "/images/shops/sangeetha-veg.png",
    "ratna-cafe-estd-1948": "/images/shops/ratna-cafe.jpg",
    "kumar-mess": "/images/shops/kumar-mess.jpg",
    "madurai-famous-jigarthanda": "/images/shops/jigarthanda.jpg",
    "hari-bhavanam": "/images/shops/hari-bhavanam.webp",
    "a2b-adyar-ananda-bhavan": "/images/shops/a2b.jpg",
    "ambur-star-briyani-estd-1890": "/images/shops/ambur-star.jpg",
    "hotel-saravana-bhavan": "/images/shops/saravana-bhavan.jpg",
    "erode-amman-mess": "/images/shops/erode-amman-mess.png",
    "selvi-mess": "/images/shops/selvi-mess.png",
    "shri-sangeethas": "/images/shops/shri-sangeethas.webp",
    "velu-military-hotel": "/images/shops/velu-military.webp",
    "hotel-sree-sabarees": "/images/shops/sree-sabarees.png",
    "iruttu-kadai-halwa-house": "/images/shops/iruttu-kadai-shop.jpg",
    "thoothukudi-macaroon-bakery": "/images/shops/macaroon.jpg",
    "karaikudi-priya-mess": "/images/shops/karaikudi-priya.jpg",
    "nair-mess-triplicane": "/images/shops/nair-mess.jpg",
    "sukkubhai-biryani": "/images/shops/sukkubhai.jpg",
    "konar-mess-simmakkal": "/images/shops/konar-mess.jpg",
    "mtr-mavalli-tiffin-rooms": "/images/shops/mtr.jpg",
    "vidyarthi-bhavan": "/images/shops/vidyarthi-bhavan.jpg",
    "meghana-foods": "/images/shops/meghana-foods.png",
    "kongu-parotta-stall-erode": "/images/shops/kongu-parotta-stall.webp",
    "biryanipalayam-erode": "/images/shops/biryanipalayam.png",
    "yaa-mohaideen-briyani-villupuram": "/images/shops/yaa-mohaideen.jpg",
    "velan-mess-villupuram": "/images/shops/velan-mess.jpg",
    "saravana-mess-villupuram": "/images/shops/saravana-mess-villupuram.jpg",
    "hotel-aandavar-thoothukudi": "/images/shops/hotel-aandavar.jpg",
    "thamira-restaurant-thoothukudi": "/images/shops/thamira.png",
    "sathars-restaurant": "/images/shops/sathars.jpg",
    "kumbakonam-degree-coffee-house": "/images/shops/kumbakonam-coffee.png",
    "hotel-arya-bhavan": "/images/shops/arya-bhavan.jpg",
}


class Command(BaseCommand):
    help = "Assign each restaurant's real storefront/brand photo in MySQL"

    def handle(self, *args, **options):
        public_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "frontend", "public"))
        check_files = os.path.isdir(public_dir)
        updated = 0
        missing = []
        for slug, img_url in MAP.items():
            if check_files:
                full_path = os.path.join(public_dir, img_url.lstrip("/").replace("/", os.sep))
                if not os.path.exists(full_path):
                    missing.append((slug, img_url))
                    continue
            count = Restaurant.objects.filter(slug=slug).update(image_url=img_url, banner_url=img_url)
            if count:
                updated += count
        self.stdout.write(self.style.SUCCESS(f"Updated {updated} restaurants with unique real photos!"))
        if missing:
            self.stdout.write(self.style.WARNING(f"Missing files ({len(missing)}): {missing}"))
