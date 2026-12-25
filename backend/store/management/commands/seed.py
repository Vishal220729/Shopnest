from django.contrib.auth.models import User
from django.core.management.base import BaseCommand
from store.models import Category, MenuItem, Order, OrderItem, Product, Restaurant, UserProfile


class Command(BaseCommand):
    help = "Seed SHOPNEST MySQL database with rich products, restaurants, menus, users, and sample order"

    def handle(self, *args, **options):
        # 1. Users
        admin_user, created = User.objects.get_or_create(
            username="admin",
            defaults={
                "email": "admin@shopnest.local",
                "first_name": "SHOPNEST",
                "last_name": "Admin",
                "is_staff": True,
                "is_superuser": True,
            },
        )
        admin_user.set_password("Admin@123")
        admin_user.is_staff = True
        admin_user.is_superuser = True
        admin_user.save()
        UserProfile.objects.get_or_create(
            user=admin_user,
            defaults={"phone": "9876543210", "default_address": "12 Race Course Road", "city": "Coimbatore", "pincode": "641018"},
        )

        demo_user, _ = User.objects.get_or_create(
            username="vishal",
            defaults={
                "email": "vishal@shopnest.local",
                "first_name": "Vishal",
                "last_name": "R",
            },
        )
        demo_user.set_password("Demo@123")
        demo_user.save()
        UserProfile.objects.get_or_create(
            user=demo_user,
            defaults={"phone": "9840123456", "default_address": "42 Avinashi Road, Peelamedu", "city": "Coimbatore", "pincode": "641004"},
        )

        # 2. Categories
        cat_data = [
            ("Audio", "product", "Studio headphones, earbuds & acoustic speakers"),
            ("Wearables", "product", "Precision smartwatches & everyday eyewear"),
            ("Footwear & Bags", "product", "Engineered runners, travel packs & carry"),
            ("Desk & Living", "product", "Tactile keyboards, lamps, mugs & optics"),
            ("South Indian", "food", "Heritage filter coffee, dosas & slow-cooked biryanis"),
            ("Italian", "food", "Wood-fired sourdough pizzas & handmade pastas"),
            ("Japanese", "food", "Brothy ramen, fresh sushi & steamed dumplings"),
            ("Artisan Bistro", "food", "Brioche burgers, truffle fries & cold shakes"),
        ]
        cats = {}
        for name, ctype, desc in cat_data:
            obj, _ = Category.objects.update_or_create(
                name=name,
                defaults={"category_type": ctype, "description": desc},
            )
            cats[name] = obj

        # 3. Products (12 curated items with real local images)
        products = [
            {
                "name": "Auralis Studio Wireless Headphones",
                "category": cats["Audio"],
                "brand": "Auralis",
                "price": "4999.00",
                "original_price": "6999.00",
                "description": "Precision-tuned 40mm dynamic drivers with adaptive active noise cancellation, plush memory-foam ear cushions, and 38 hours of uninterrupted playback.",
                "specs": {"Battery Life": "38 Hours", "Connectivity": "Bluetooth 5.4 / USB-C", "Weight": "248 g", "Warranty": "2 Years"},
                "image_url": "/images/headphones.jpg",
                "rating": "4.9",
                "reviews_count": 312,
                "stock": 28,
                "featured": True,
            },
            {
                "name": "Pulse Pods Pro ANC Earbuds",
                "category": cats["Audio"],
                "brand": "Auralis",
                "price": "2799.00",
                "original_price": "3999.00",
                "description": "Featherlight in-ear monitors engineered for crystal-clear voice calls, deep bass punch, and IPX5 sweat resistance.",
                "specs": {"Playback": "32 Hrs w/ Case", "Driver": "11mm Titanium", "Water Rating": "IPX5", "Charging": "USB-C Fast Charge"},
                "image_url": "/images/earbuds.jpg",
                "rating": "4.7",
                "reviews_count": 218,
                "stock": 40,
                "featured": True,
            },
            {
                "name": "Meridian S3 Minimal Smartwatch",
                "category": cats["Wearables"],
                "brand": "Meridian",
                "price": "5499.00",
                "original_price": "7499.00",
                "description": "Brushed alloy case paired with an ultra-bright AMOLED display, continuous heart-rate tracking, sleep insights, and 10-day battery endurance.",
                "specs": {"Display": "1.78\" AMOLED", "Battery": "Up to 10 Days", "Water Resistance": "5 ATM", "Strap": "20mm Quick Release"},
                "image_url": "/images/smartwatch.jpg",
                "rating": "4.8",
                "reviews_count": 184,
                "stock": 19,
                "featured": True,
            },
            {
                "name": "Stride Knit Runner Sneakers",
                "category": cats["Footwear & Bags"],
                "brand": "Veloce",
                "price": "3499.00",
                "original_price": "4499.00",
                "description": "Breathable engineered mesh upper with dual-density rebound foam midsole designed for effortless city miles and all-day comfort.",
                "specs": {"Upper": "Engineered Knit", "Midsole": "Dual-Density EVA", "Weight": "235 g", "Fit": "True to Size"},
                "image_url": "/images/sneakers.jpg",
                "rating": "4.8",
                "reviews_count": 421,
                "stock": 34,
                "featured": True,
            },
            {
                "name": "Nomad 24L Weatherproof Backpack",
                "category": cats["Footwear & Bags"],
                "brand": "Kanso",
                "price": "2899.00",
                "original_price": "3799.00",
                "description": "Structured daily carry crafted from recycled ballistic canvas with a padded 16-inch laptop vault and hidden passport pocket.",
                "specs": {"Capacity": "24 Litres", "Laptop Fit": "Up to 16\"", "Fabric": "Recycled Canvas", "Zippers": "YKK AquaGuard"},
                "image_url": "/images/backpack.jpg",
                "rating": "4.9",
                "reviews_count": 165,
                "stock": 22,
                "featured": True,
            },
            {
                "name": "Solstice Polarized Sunglasses",
                "category": cats["Wearables"],
                "brand": "Atelier Sun",
                "price": "1599.00",
                "original_price": "2299.00",
                "description": "Hand-finished matte acetate frames fitted with UV400 polarized lenses for razor-sharp glare reduction.",
                "specs": {"Lenses": "UV400 Polarized", "Frame": "Plant Acetate", "Hinges": "5-Barrel Steel", "Case": "Hard Leather Included"},
                "image_url": "/images/sunglasses.jpg",
                "rating": "4.6",
                "reviews_count": 143,
                "stock": 30,
                "featured": False,
            },
            {
                "name": "EchoField Portable Speaker",
                "category": cats["Audio"],
                "brand": "Auralis",
                "price": "3299.00",
                "original_price": "4299.00",
                "description": "360-degree room-filling acoustic projection wrapped in woven acoustic fabric with deep passive radiators.",
                "specs": {"Output": "24W Stereo", "Battery": "18 Hours", "Rating": "IP67 Waterproof", "Pairing": "TWS Dual Link"},
                "image_url": "/images/speaker.jpg",
                "rating": "4.7",
                "reviews_count": 197,
                "stock": 25,
                "featured": True,
            },
            {
                "name": "Keyform 75 Mechanical Keyboard",
                "category": cats["Desk & Living"],
                "brand": "Keyform",
                "price": "4299.00",
                "original_price": "5499.00",
                "description": "Gasket-mounted hot-swappable 75% mechanical board with lubricated tactile switches and matte PBT keycaps.",
                "specs": {"Layout": "75% Compact", "Switches": "Hot-Swap Tactile", "Modes": "Tri-Mode Wireless", "Keycaps": "Double-Shot PBT"},
                "image_url": "/images/keyboard.jpg",
                "rating": "4.9",
                "reviews_count": 289,
                "stock": 15,
                "featured": True,
            },
            {
                "name": "Hearth Matte Ceramic Mug Set",
                "category": cats["Desk & Living"],
                "brand": "Kanso",
                "price": "899.00",
                "original_price": "1299.00",
                "description": "Kiln-fired stoneware mugs in warm alabaster glaze designed for balanced heat retention and comfortable daily pours.",
                "specs": {"Capacity": "320 ml × 2", "Material": "Stoneware Ceramic", "Dishwasher": "Safe", "Finish": "Satin Matte"},
                "image_url": "/images/tumbler.jpg",
                "rating": "4.6",
                "reviews_count": 98,
                "stock": 50,
                "featured": False,
            },
            {
                "name": "Kino Instant Film Camera",
                "category": cats["Desk & Living"],
                "brand": "Kino Optics",
                "price": "6999.00",
                "original_price": "8499.00",
                "description": "Tactile analog-inspired instant camera with auto exposure metering, sharp glass lens, and effortless point-and-shoot charm.",
                "specs": {"Lens": "60mm Glass", "Flash": "Auto-Adjust", "Power": "Rechargeable Li-Ion", "Film": "Standard Instant"},
                "image_url": "/images/camera.jpg",
                "rating": "4.8",
                "reviews_count": 134,
                "stock": 12,
                "featured": True,
            },
            {
                "name": "Saddle Full-Grain Leather Wallet",
                "category": cats["Footwear & Bags"],
                "brand": "Kanso",
                "price": "1299.00",
                "original_price": "1799.00",
                "description": "Slim RFID-shielded bifold wallet crafted from vegetable-tanned leather that develops a rich patina with age.",
                "specs": {"Slots": "6 Cards + Bill Fold", "Material": "Full-Grain Leather", "Shielding": "RFID Blocking", "Thickness": "9 mm"},
                "image_url": "/images/wallet.jpg",
                "rating": "4.7",
                "reviews_count": 156,
                "stock": 42,
                "featured": False,
            },
            {
                "name": "Arc Architect Desk Lamp",
                "category": cats["Desk & Living"],
                "brand": "Atelier Light",
                "price": "2499.00",
                "original_price": "3299.00",
                "description": "Balanced matte aluminum swing-arm desk lamp offering flicker-free warm-to-daylight stepless dimming.",
                "specs": {"Color Temp": "2700K – 5500K", "CRI": "95+ True Color", "Material": "Anodized Aluminum", "Control": "Rotary Dimmer"},
                "image_url": "/images/desk_lamp.jpg",
                "rating": "4.8",
                "reviews_count": 112,
                "stock": 20,
                "featured": False,
            },
        ]
        for p in products:
            Product.objects.update_or_create(name=p["name"], defaults=p)

        # 4. Restaurants & Menus
        restaurants = [
            {
                "name": "Kongu Heritage Kitchen",
                "cuisine": "South Indian",
                "tagline": "Stone-ground batters, aromatic spice roasts, and brass-davara filter coffee.",
                "description": "A modern celebration of Tamil Nadu comfort classics. Every morning begins with fermented heirloom rice batter, hand-pounded masalas, and slow-simmered gravies cooked in small batches.",
                "address": "18 DB Road, RS Puram, Coimbatore",
                "delivery_time": "20–30 mins",
                "min_order": "149.00",
                "rating": "4.8",
                "reviews_count": 642,
                "image_url": "/images/rest_south.jpg",
                "banner_url": "/images/rest_south.jpg",
                "is_open": True,
                "featured": True,
                "dishes": [
                    ("Ghee Roast Masala Dosa", "Signature Mains", "130.00", "160.00", "Crisp golden crepe brushed with clarified cow ghee, stuffed with spiced potato masala, served with three fresh chutneys and sambar.", True, True, "12 min", "4.9", "/images/dosa.jpg"),
                    ("Kongu Chicken Dum Biryani", "Signature Mains", "260.00", "310.00", "Seeraga samba rice layered with tender country-spiced chicken, caramelized shallots, mint, and served with raita & salna.", False, True, "18 min", "4.9", "/images/biryani.jpg"),
                    ("Mallipoo Idli & Sambar", "Tiffin & Starters", "95.00", None, "Cloud-soft steamed rice cakes drenched in slow-brewed arachuvitta sambar and tempered coconut chutney.", True, False, "10 min", "4.7", "/images/idli.jpg"),
                    ("Pepper Curry Platter", "Signature Mains", "220.00", None, "Aromatic black-pepper gravy simmered with freshly roasted fennel, curry leaves, and Malabar spices.", False, False, "16 min", "4.6", "/images/curry.jpg"),
                    ("Degree Filter Coffee", "Beverages", "65.00", None, "Froth-pulled single-estate Chikmagalur decoction blended with farm-fresh full-cream milk.", True, True, "5 min", "4.9", "/images/coffee.jpg"),
                ],
            },
            {
                "name": "Forno & Basil",
                "cuisine": "Italian",
                "tagline": "72-hour cold-fermented sourdough pizzas & silken handmade pastas.",
                "description": "Fired at 450°C inside a brick oven using imported San Marzano tomatoes, fior di latte mozzarella, and fragrant sweet basil harvested daily.",
                "address": "74 Race Course Promenade, Coimbatore",
                "delivery_time": "25–35 mins",
                "min_order": "199.00",
                "rating": "4.9",
                "reviews_count": 518,
                "image_url": "/images/rest_italian.jpg",
                "banner_url": "/images/rest_italian.jpg",
                "is_open": True,
                "featured": True,
                "dishes": [
                    ("Margherita Verace Pizza", "Wood-Fired Pizzas", "329.00", "399.00", "Blistered sourdough crust topped with crushed San Marzano sauce, fresh mozzarella di bufala, extra-virgin olive oil, and basil leaves.", True, True, "15 min", "4.9", "/images/pizza.jpg"),
                    ("Truffle Alfredo Rigatoni", "Handmade Pastas", "349.00", None, "Al dente rigatoni tossed in velvety aged Parmesan cream sauce with sautéed wild mushrooms and toasted cracked pepper.", True, True, "18 min", "4.8", "/images/pasta.jpg"),
                    ("Heirloom Tomato Bruschetta", "Starters", "199.00", None, "Char-grilled sourdough slices rubbed with roasted garlic, crowned with vine-ripened tomatoes, balsamic glaze, and basil.", True, False, "10 min", "4.6", "/images/bruschetta.jpg"),
                    ("Classic Espresso Tiramisu", "Desserts", "249.00", None, "Savoiardi biscuits steeped in dark roast espresso, layered between whipped mascarpone cream and dusted with Dutch cocoa.", True, True, "8 min", "4.9", "/images/tiramisu.jpg"),
                ],
            },
            {
                "name": "Kuro Ramen Bar",
                "cuisine": "Japanese",
                "tagline": "Rich 14-hour simmered broths, crisp gyoza & chef-crafted sushi rolls.",
                "description": "Minimalist counter dining offering deep umami ramen bowls, flame-seared nigiri, and small-batch Kyoto ceremonial matcha.",
                "address": "9 Brookefields Courtyard, Coimbatore",
                "delivery_time": "25–40 mins",
                "min_order": "249.00",
                "rating": "4.7",
                "reviews_count": 389,
                "image_url": "/images/rest_japanese.jpg",
                "banner_url": "/images/rest_japanese.jpg",
                "is_open": True,
                "featured": True,
                "dishes": [
                    ("Spicy Miso Ramen Bowl", "Ramen Bowls", "389.00", "449.00", "Springy alkaline noodles submerged in savory chili-miso broth with soft-boiled ajitama egg, charred corn, scallions, and nori.", False, True, "18 min", "4.8", "/images/ramen.jpg"),
                    ("Chef's Assorted Sushi Platter", "Sushi & Rolls", "499.00", None, "Eight handcrafted nigiri and maki pieces prepared with seasoned Koshihikari rice, pickled ginger, and freshly grated wasabi.", False, True, "20 min", "4.9", "/images/sushi.jpg"),
                    ("Pan-Seared Veg Gyoza", "Small Plates", "229.00", None, "Crispy-bottomed dumplings stuffed with shiitake mushrooms, cabbage, ginger, and sesame, served with house yuzu soy dip.", True, False, "12 min", "4.7", "/images/dumplings.jpg"),
                    ("Iced Kyoto Matcha Latte", "Beverages", "195.00", None, "First-harvest ceremonial matcha whisked smooth over velvety chilled oat milk.", True, True, "6 min", "4.8", "/images/matcha.jpg"),
                ],
            },
            {
                "name": "Ember & Brioche",
                "cuisine": "Artisan Bistro",
                "tagline": "Double-seared smash burgers, rosemary skin-on fries & thick shakes.",
                "description": "Elevated neighborhood bistro cooking grass-fed patties, house-baked butter brioche buns, fermented pickles, and handcrafted sauces.",
                "address": "112 Avinashi Road, Peelamedu, Coimbatore",
                "delivery_time": "20–30 mins",
                "min_order": "149.00",
                "rating": "4.7",
                "reviews_count": 476,
                "image_url": "/images/rest_bistro.jpg",
                "banner_url": "/images/rest_bistro.jpg",
                "is_open": True,
                "featured": True,
                "dishes": [
                    ("Smoked Cheddar Brioche Burger", "Burgers", "279.00", "329.00", "Juicy seared patty stacked with aged smoked cheddar, caramelized onion jam, crisp lettuce, and smoky house aioli in toasted brioche.", False, True, "15 min", "4.8", "/images/burger.jpg"),
                    ("Crispy Rosemary Sea-Salt Fries", "Sides", "139.00", None, "Double-fried golden potato batons tossed with crispy rosemary, flaky sea salt, and roasted garlic dip.", True, True, "10 min", "4.7", "/images/fries.jpg"),
                    ("Toasted Sourdough Club Sandwich", "Sandwiches", "239.00", None, "Triple-layered grilled sourdough packed with herb-marinated veggies, melted provolone, avocado smash, and basil pesto.", True, False, "12 min", "4.6", "/images/sandwich.jpg"),
                    ("Belgian Dark Chocolate Shake", "Shakes & Desserts", "189.00", None, "Rich single-origin dark chocolate spun thick with artisanal vanilla bean gelato.", True, True, "6 min", "4.9", "/images/shake.jpg"),
                ],
            },
        ]

        for rdata in restaurants:
            dishes = rdata.pop("dishes")
            rest, _ = Restaurant.objects.update_or_create(name=rdata["name"], defaults=rdata)
            for name, section, price, orig, desc, is_veg, is_best, prep, rating, img in dishes:
                MenuItem.objects.update_or_create(
                    restaurant=rest,
                    name=name,
                    defaults={
                        "section": section,
                        "price": price,
                        "original_price": orig,
                        "description": desc,
                        "is_veg": is_veg,
                        "is_bestseller": is_best,
                        "prep_time": prep,
                        "rating": rating,
                        "image_url": img,
                        "is_available": True,
                    },
                )

        # 5. Seed one sample order if none exists
        if not Order.objects.exists():
            sample_prod = Product.objects.first()
            sample_dish = MenuItem.objects.first()
            if sample_prod and sample_dish:
                order = Order.objects.create(
                    user=demo_user,
                    full_name="Vishal R",
                    phone="9840123456",
                    address="42 Avinashi Road, Peelamedu",
                    city="Coimbatore",
                    pincode="641004",
                    payment_method="Cash on Delivery",
                    subtotal=sample_prod.price + sample_dish.price,
                    delivery_fee="0.00",
                    total=sample_prod.price + sample_dish.price,
                    status="Confirmed",
                )
                OrderItem.objects.create(
                    order=order,
                    item_type="product",
                    product=sample_prod,
                    name=sample_prod.name,
                    subtitle=sample_prod.brand,
                    image_url=sample_prod.image_url,
                    unit_price=sample_prod.price,
                    quantity=1,
                )
                OrderItem.objects.create(
                    order=order,
                    item_type="dish",
                    menu_item=sample_dish,
                    name=sample_dish.name,
                    subtitle=sample_dish.restaurant.name,
                    image_url=sample_dish.image_url,
                    unit_price=sample_dish.price,
                    quantity=1,
                )

        self.stdout.write(
            self.style.SUCCESS(
                f"Seeded {Category.objects.count()} categories, {Product.objects.count()} products, "
                f"{Restaurant.objects.count()} restaurants, {MenuItem.objects.count()} menu items, "
                f"{User.objects.count()} users, {Order.objects.count()} order(s)."
            )
        )
