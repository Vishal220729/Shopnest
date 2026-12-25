import re
from django.contrib.auth.models import User
from django.core.management.base import BaseCommand
from store.models import Restaurant, UserProfile


SHORT_USERNAMES = {
    "dindigul-thalappakatti": "thalappakatti",
    "sree-annapoorna-gowrishankar": "annapoorna",
    "murugan-idli-shop": "muruganidli",
    "junior-kuppanna": "kuppanna",
    "anjappar-chettinad-restaurant": "anjappar",
    "buhari-hotel-estd-1951": "buhari",
    "sangeetha-veg-restaurant": "sangeetha",
    "ratna-cafe-estd-1948": "ratnacafe",
    "kumar-mess": "kumarmess",
    "madurai-famous-jigarthanda": "jigarthanda",
    "hari-bhavanam": "haribhavanam",
    "a2b-adyar-ananda-bhavan": "a2b",
    "ambur-star-briyani-estd-1890": "amburstar",
    "hotel-saravana-bhavan": "saravanabhavan",
    "erode-amman-mess": "erodeamman",
    "selvi-mess": "selvimess",
    "shri-sangeethas": "shrisangeethas",
    "velu-military-hotel": "velumilitary",
    "hotel-sree-sabarees": "sabarees",
    "iruttu-kadai-halwa-house": "iruttukadai",
    "thoothukudi-macaroon-bakery": "macaroon",
    "karaikudi-priya-mess": "priyamess",
    "nair-mess-triplicane": "nairmess",
    "sukkubhai-biryani": "sukkubhai",
    "konar-mess-simmakkal": "konarmess",
    "mtr-mavalli-tiffin-rooms": "mtr",
    "vidyarthi-bhavan": "vidyarthibhavan",
    "meghana-foods": "meghanafoods",
    "kongu-parotta-stall-erode": "konguparotta",
    "biryanipalayam-erode": "biryanipalayam",
    "yaa-mohaideen-briyani-villupuram": "yaamohaideen",
    "velan-mess-villupuram": "velanmess",
    "saravana-mess-villupuram": "saravanamess",
    "hotel-aandavar-thoothukudi": "aandavar",
    "thamira-restaurant-thoothukudi": "thamira",
    "sathars-restaurant": "sathars",
    "kumbakonam-degree-coffee-house": "kumbakonamcoffee",
    "hotel-arya-bhavan": "aryabhavan",
    "kongu-heritage-kitchen": "konguheritage",
    "forno-basil": "fornobasil",
    "kuro-ramen-bar": "kuroramen",
    "ember-brioche": "emberbrioche",
}


class Command(BaseCommand):
    help = "Create a dedicated manager login account for every restaurant in MySQL"

    def handle(self, *args, **options):
        created_rows = []
        default_pw = "Rest@123"
        for rest in Restaurant.objects.all().order_by("name"):
            username = SHORT_USERNAMES.get(rest.slug) or re.sub(r"[^a-z0-9]", "", rest.slug)[:24]
            email = f"{username}@shopnest.local"
            user, _ = User.objects.get_or_create(
                username=username,
                defaults={
                    "email": email,
                    "first_name": rest.name[:30],
                    "last_name": "Manager",
                    "is_staff": False,
                    "is_superuser": False,
                },
            )
            user.email = email
            user.first_name = rest.name[:30]
            user.last_name = "Manager"
            user.is_active = True
            user.is_staff = False
            user.is_superuser = False
            user.set_password(default_pw)
            user.save()

            profile, _ = UserProfile.objects.get_or_create(user=user)
            profile.role = "restaurant_manager"
            profile.managed_restaurant = rest
            profile.save()
            created_rows.append((rest.name, rest.cuisine, username, email, default_pw))

        # Write clean markdown reference sheet in project root
        lines = [
            "# SHOPNEST — Individual Restaurant Login Credentials",
            "",
            "Login URL: **http://localhost:5173/login**  ",
            "After logging in, each restaurant automatically opens its **own private Manager Portal** (`/manager`) showing **only its own restaurant settings, dishes, and orders**.",
            "",
            "| # | Restaurant | Cuisine | Username | Email | Password |",
            "| :--- | :--- | :--- | :--- | :--- | :--- |",
        ]
        for idx, (name, cuisine, username, email, pw) in enumerate(created_rows, start=1):
            lines.append(f"| {idx} | **{name}** | {cuisine} | `{username}` | `{email}` | `{pw}` |")

        lines.extend([
            "",
            "---",
            "### Admin & Sample Customer Logins",
            "- **Admin Dashboard** (`http://localhost:5173/admin`): `admin` / `Admin@123`",
            "- **Customer** (`http://localhost:5173`): `vishal` / `Demo@123`",
            "",
        ])

        import os
        if not os.getenv("VERCEL"):
            out_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "RESTAURANT_LOGINS.md"))
            if os.path.isdir(os.path.dirname(out_path)):
                with open(out_path, "w", encoding="utf-8") as f:
                    f.write("\n".join(lines))

        self.stdout.write(
            self.style.SUCCESS(
                f"Created/updated {len(created_rows)} dedicated restaurant logins!"
            )
        )
