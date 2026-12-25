from django.core.management.base import BaseCommand
from store.models import Category, MenuItem, Restaurant


class Command(BaseCommand):
    help = "Seed additional iconic Tamil Nadu restaurants across Salem, Trichy, Tirunelveli, Vellore, Karaikudi, Erode & Chennai"

    def handle(self, *args, **options):
        Category.objects.update_or_create(
            name="Sweets & Heritage",
            defaults={"category_type": "food", "description": "Tirunelveli halwa, Thoothukudi macaroons & traditional TN sweets"},
        )

        more_restaurants = [
            {
                "name": "Ambur Star Briyani (Estd. 1890)",
                "cuisine": "Biryani",
                "tagline": "Century-old Ambur seeraga samba dum biryani from Vellore district.",
                "description": "Established in 1890 in Ambur, celebrated across Tamil Nadu for tangy, gently spiced mutton and chicken biryanis cooked with red chilli paste and aromatic brinjal thokku.",
                "address": "MC Road, Ambur & Anna Nagar, Chennai, Tamil Nadu",
                "delivery_time": "25–35 mins",
                "min_order": "199.00",
                "rating": "4.7",
                "reviews_count": 3840,
                "image_url": "/images/tn_rest_biryani.jpg",
                "banner_url": "/images/tn_rest_biryani.jpg",
                "is_open": True,
                "featured": True,
                "dishes": [
                    ("Ambur Mutton Biryani", "Signature Biryanis", "389.00", None, "Traditional Ambur mutton dum biryani served with brinjal thokku and onion raita.", False, True, "18 min", "4.8", "/images/tn_mutton_biryani.jpg"),
                    ("Ambur Mutton XL Biryani", "Signature Biryanis", "450.00", None, "Generous XL portion of classic Ambur seeraga samba mutton biryani.", False, False, "20 min", "4.8", "/images/tn_mutton_biryani.jpg"),
                    ("Ambur Chicken Biryani", "Signature Biryanis", "285.00", None, "Mildly spiced signature Ambur chicken biryani with tender bone-in pieces.", False, True, "16 min", "4.7", "/images/biryani.jpg"),
                    ("Chicken 65 Biryani", "Signature Biryanis", "349.00", None, "Fluffy Ambur biryani layered with crispy boneless Chicken 65.", False, True, "18 min", "4.8", "/images/biryani.jpg"),
                    ("Boneless Chicken 65", "Starters", "260.00", None, "Crispy spiced red Chicken 65 tossed with curry leaves.", False, True, "14 min", "4.7", "/images/tn_chicken65.jpg"),
                ],
            },
            {
                "name": "Hotel Saravana Bhavan",
                "cuisine": "South Indian Veg",
                "tagline": "Tamil Nadu's globally loved vegetarian tiffin & meals classic.",
                "description": "Iconic Chennai vegetarian chain renowned worldwide for fluffy mini idlis dipped in fragrant sambar, buttery pongal, crisp masala dosas, and silky rava kesari.",
                "address": "KK Nagar & Mylapore, Chennai, Tamil Nadu",
                "delivery_time": "20–30 mins",
                "min_order": "99.00",
                "rating": "4.6",
                "reviews_count": 5920,
                "image_url": "/images/tn_rest_veg.jpg",
                "banner_url": "/images/tn_rest_veg.jpg",
                "is_open": True,
                "featured": True,
                "dishes": [
                    ("HSB Mini Tiffin", "Tiffin Combos", "231.00", None, "Rava kesari, ghee pongal, medhu vada, 5 mini idlis & mini masala dosa with sambar and chutneys.", True, True, "14 min", "4.8", "/images/tn_thali.jpg"),
                    ("Ghee Masala Dosa", "Signature Dosas", "165.00", None, "Crisp golden masala dosa generously basted in pure cow ghee.", True, True, "12 min", "4.7", "/images/dosa.jpg"),
                    ("Ghee Pongal", "Breakfast Classics", "125.00", None, "Silky rice and moong dal pongal tempered with black pepper, cumin & roasted cashews.", True, False, "10 min", "4.7", "/images/tn_thali.jpg"),
                    ("Rava Kesari", "Desserts", "85.00", None, "Warm saffron-infused semolina dessert topped with ghee-roasted cashews.", True, True, "6 min", "4.8", "/images/tn_dessert.jpg"),
                ],
            },
            {
                "name": "Erode Amman Mess",
                "cuisine": "Kongu Cuisine",
                "tagline": "Famous for viral Japan Chicken, mutton biryani & crispy kothu.",
                "description": "Born in Erode and loved across Tamil Nadu for creamy sweet-spicy Japan Chicken, fiery Kongu mutton chukka, flaky kothu parottas, and smoky biryani.",
                "address": "Perundurai Road, Erode & T. Nagar, Chennai, Tamil Nadu",
                "delivery_time": "25–35 mins",
                "min_order": "199.00",
                "rating": "4.8",
                "reviews_count": 4210,
                "image_url": "/images/tn_rest_heritage.jpg",
                "banner_url": "/images/tn_rest_heritage.jpg",
                "is_open": True,
                "featured": True,
                "dishes": [
                    ("Signature Japan Chicken", "House Icons", "317.00", None, "Crispy fried chicken coated in silky garlic-cashew cream sauce — their most iconic dish.", False, True, "16 min", "4.9", "/images/tn_chicken_fry.jpg"),
                    ("Erode Mutton Biryani", "Biryanis", "389.00", None, "Fragrant Kongu-style mutton biryani served with pepper gravy and raita.", False, True, "18 min", "4.8", "/images/tn_mutton_biryani.jpg"),
                    ("Mutton Kothu Parotta", "Parottas", "325.00", None, "Hot griddle-minced parotta tossed with spicy mutton roast, egg & salna.", False, True, "15 min", "4.8", "/images/tn_parotta.jpg"),
                    ("Chicken Kothu Parotta", "Parottas", "263.00", None, "Street-style flaky parotta chopped with juicy chicken masala & fiery salna.", False, False, "14 min", "4.7", "/images/tn_parotta.jpg"),
                ],
            },
            {
                "name": "Selvi Mess",
                "cuisine": "Kongu Cuisine",
                "tagline": "Salem's powerhouse mess for Pallipalayam, biryani & parotta.",
                "description": "A Salem institution across Swarnapuri, Shevapet, and Seelanaickenpatti serving hearty banana-leaf non-veg meals, fiery mutton pallipalayam, and late-evening parotta feasts.",
                "address": "Swarnapuri, Salem, Tamil Nadu",
                "delivery_time": "20–30 mins",
                "min_order": "149.00",
                "rating": "4.7",
                "reviews_count": 3120,
                "image_url": "/images/tn_rest_heritage.jpg",
                "banner_url": "/images/tn_rest_heritage.jpg",
                "is_open": True,
                "featured": False,
                "dishes": [
                    ("Salem Mutton Biryani", "Biryanis", "460.00", None, "Rich traditional Salem mutton biryani cooked on woodfire with small-grain rice.", False, True, "20 min", "4.8", "/images/tn_mutton_biryani.jpg"),
                    ("Chicken Biryani", "Biryanis", "280.00", None, "Comforting homestyle chicken biryani with salna and boiled egg.", False, True, "16 min", "4.7", "/images/biryani.jpg"),
                    ("Chicken Pallipalayam", "Starters", "355.00", None, "Bold Salem-style Pallipalayam fry with dried red chillies, shallots & coconut.", False, True, "16 min", "4.8", "/images/tn_chicken_fry.jpg"),
                    ("Chicken Kothu Parotta", "Parottas", "230.00", None, "Tawa-minced layered parotta with spicy chicken curry.", False, False, "14 min", "4.7", "/images/tn_parotta.jpg"),
                    ("Egg Parotta", "Parottas", "70.00", None, "Crisp layered flaky parotta sealed with seasoned egg roast.", False, False, "10 min", "4.6", "/images/tn_parotta.jpg"),
                ],
            },
            {
                "name": "Shri Sangeethas",
                "cuisine": "South Indian Veg",
                "tagline": "Trichy's landmark pure-veg restaurant since 1966.",
                "description": "Beloved across Tiruchirappalli (Thillai Nagar & Central Bus Stand) for cashewnut rava dosa, unlimited traditional banana-leaf meals, and comforting breakfast tiffins.",
                "address": "Thillai Nagar, Tiruchirappalli (Trichy), Tamil Nadu",
                "delivery_time": "20–30 mins",
                "min_order": "99.00",
                "rating": "4.8",
                "reviews_count": 3480,
                "image_url": "/images/tn_rest_veg.jpg",
                "banner_url": "/images/tn_rest_veg.jpg",
                "is_open": True,
                "featured": False,
                "dishes": [
                    ("Cashewnut Rava Dosa", "Signature Dosas", "215.00", None, "Lacy golden rava dosa generously topped with ghee-roasted cashews & green chillies.", True, True, "14 min", "4.9", "/images/dosa.jpg"),
                    ("Ghee Roast Dosa", "Signature Dosas", "179.00", None, "Crisp conical roast brushed with fragrant cow ghee.", True, True, "12 min", "4.8", "/images/dosa.jpg"),
                    ("Full South Indian Meals", "Meals", "220.00", None, "Complete banana-leaf veg thali with rice, sambar, vatha kuzhambu, rasam, poriyal, kootu & payasam.", True, True, "15 min", "4.8", "/images/tn_thali.jpg"),
                    ("Mini Meals", "Meals", "180.00", None, "Compact Trichy-style lunch platter with variety rice, chapathi, curd rice & sweet.", True, False, "12 min", "4.7", "/images/tn_thali.jpg"),
                    ("Idli (2 Pcs)", "Breakfast", "50.00", None, "Steamed soft idlis paired with hot sambar and fresh chutneys.", True, False, "8 min", "4.7", "/images/idli.jpg"),
                ],
            },
            {
                "name": "Velu Military Hotel",
                "cuisine": "Madurai Special",
                "tagline": "No-frills classic Madurai military hotel feasts in Chennai.",
                "description": "Renowned across Chennai for honest, pocket-friendly traditional Madurai-style biryanis, pepper chicken fry, mutton sukka varuval, and crisp mutton kola urundai.",
                "address": "Vadapalani, Chennai, Tamil Nadu",
                "delivery_time": "20–30 mins",
                "min_order": "149.00",
                "rating": "4.6",
                "reviews_count": 2890,
                "image_url": "/images/tn_rest_heritage.jpg",
                "banner_url": "/images/tn_rest_heritage.jpg",
                "is_open": True,
                "featured": False,
                "dishes": [
                    ("Velu Mutton Biryani", "Biryanis", "250.00", None, "Value-packed traditional Madurai-style mutton biryani served hot with salna.", False, True, "16 min", "4.8", "/images/tn_mutton_biryani.jpg"),
                    ("Velu Chicken Biryani", "Biryanis", "210.00", None, "Aromatic classic spiced chicken biryani with raita and gravy.", False, True, "15 min", "4.7", "/images/biryani.jpg"),
                    ("Chicken Pepper Fry", "Starters", "200.00", None, "Dry-roasted chicken tossed in crushed black pepper & curry leaves.", False, True, "14 min", "4.7", "/images/tn_chicken_fry.jpg"),
                    ("Mutton Sukka Varuval", "Starters", "230.00", None, "Authentic military-hotel dry mutton fry loaded with shallots and masala.", False, True, "16 min", "4.8", "/images/tn_kothu.jpg"),
                    ("Mutton Kola Urundai", "Starters", "170.00", None, "Crispy spiced minced mutton meatballs fried golden brown.", False, False, "14 min", "4.7", "/images/tn_chicken65.jpg"),
                ],
            },
            {
                "name": "Hotel Sree Sabarees",
                "cuisine": "South Indian Veg",
                "tagline": "Madurai's beloved morning tiffin & golden ghee roast stop.",
                "description": "A favorite pure-vegetarian dining hall on Town Hall Road & Kamarajar Salai in Madurai serving crisp ghee roasts, fluffy sambar vadas, and fresh filter coffee.",
                "address": "Town Hall Road, Madurai, Tamil Nadu",
                "delivery_time": "20–30 mins",
                "min_order": "99.00",
                "rating": "4.7",
                "reviews_count": 3340,
                "image_url": "/images/tn_rest_veg.jpg",
                "banner_url": "/images/tn_rest_veg.jpg",
                "is_open": True,
                "featured": False,
                "dishes": [
                    ("Sabarees Ghee Roast", "Dosas", "155.00", None, "Signature tall golden crisp ghee roast served with three fresh Madurai chutneys.", True, True, "12 min", "4.8", "/images/dosa.jpg"),
                    ("Rava Masala Dosa", "Dosas", "125.00", None, "Crispy spiced semolina dosa folded with savory potato masala.", True, True, "12 min", "4.7", "/images/dosa.jpg"),
                    ("Sambar Vada", "Tiffin", "65.00", None, "Crispy medhu vada dunked in hot aromatic lentil sambar.", True, True, "8 min", "4.8", "/images/tn_vada.jpg"),
                    ("Medhu Vada (1 Pc)", "Sides", "25.00", None, "Golden fluffy lentil doughnut served crisp and hot.", True, False, "6 min", "4.6", "/images/tn_vada.jpg"),
                ],
            },
            {
                "name": "Iruttu Kadai Halwa House",
                "cuisine": "Sweets & Heritage",
                "tagline": "Tirunelveli's legendary wheat halwa since 1900.",
                "description": "Inspired by the iconic Nellaiappar Temple evening sweet shop, crafting glossy slow-stirred wheat milk halwa using Thamirabarani water and pure cow ghee.",
                "address": "East Car Street, Near Nellaiappar Temple, Tirunelveli, Tamil Nadu",
                "delivery_time": "25–40 mins",
                "min_order": "199.00",
                "rating": "4.9",
                "reviews_count": 6120,
                "image_url": "/images/tn_rest_cafe.jpg",
                "banner_url": "/images/tn_rest_cafe.jpg",
                "is_open": True,
                "featured": True,
                "dishes": [
                    ("Tirunelveli Ghee Halwa (250 g)", "Signature Halwa", "240.00", None, "Glossy slow-cooked wheat milk halwa dripping with pure aromatic cow ghee & cashews.", True, True, "10 min", "4.9", "/images/tn_dessert.jpg"),
                    ("Tirunelveli Ghee Halwa (500 g)", "Signature Halwa", "460.00", None, "Half-kilo family pack of iconic Tirunelveli wheat halwa.", True, True, "10 min", "4.9", "/images/tn_dessert.jpg"),
                    ("Tirunelveli Ghee Halwa (1 kg)", "Signature Halwa", "890.00", None, "Full-kilo festive pack sealed fresh with pure ghee & roasted cashews.", True, False, "10 min", "4.9", "/images/tn_dessert.jpg"),
                ],
            },
            {
                "name": "Thoothukudi Macaroon Bakery",
                "cuisine": "Sweets & Heritage",
                "tagline": "Crisp coastal cashew macaroons from the Pearl City.",
                "description": "Traditional Thoothukudi baking heritage specializing in melt-in-mouth spiral cashew meringue macaroons made with local roasted cashews, egg whites, and fine sugar.",
                "address": "V.E. Road, Thoothukudi (Tuticorin), Tamil Nadu",
                "delivery_time": "25–40 mins",
                "min_order": "199.00",
                "rating": "4.8",
                "reviews_count": 2180,
                "image_url": "/images/tn_rest_cafe.jpg",
                "banner_url": "/images/tn_rest_cafe.jpg",
                "is_open": True,
                "featured": False,
                "dishes": [
                    ("Tuticorin Cashew Macaroons (250 g)", "Classic Packs", "299.00", None, "Crisp airy spiral cashew meringue cookies baked golden in the coastal tradition.", False, True, "10 min", "4.9", "/images/tn_dessert.jpg"),
                    ("Tuticorin Cashew Macaroons (500 g)", "Classic Packs", "560.00", None, "Half-kilo gift tin of authentic Pearl City cashew macaroons.", False, True, "10 min", "4.8", "/images/tn_dessert.jpg"),
                    ("Premium Cashew Macaroons (1 kg)", "Classic Packs", "1050.00", None, "Full-kilo heritage box of rich double-cashew Thoothukudi macaroons.", False, False, "10 min", "4.9", "/images/tn_dessert.jpg"),
                ],
            },
            {
                "name": "Karaikudi Priya Mess",
                "cuisine": "Chettinad",
                "tagline": "Home-style Karaikudi banana-leaf feasts & fiery pepper roasts.",
                "description": "Celebrated in the heart of Chettinad for authentic household recipes — slow-simmered nattu kozhi kuzhambu, crisp prawn masala, and fluffy veechu parotta.",
                "address": "College Road, Karaikudi, Sivaganga District, Tamil Nadu",
                "delivery_time": "25–35 mins",
                "min_order": "149.00",
                "rating": "4.7",
                "reviews_count": 1940,
                "image_url": "/images/tn_rest_heritage.jpg",
                "banner_url": "/images/tn_rest_heritage.jpg",
                "is_open": True,
                "featured": False,
                "dishes": [
                    ("Chettinad Nattu Kozhi Gravy", "Chettinad Curries", "340.00", None, "Country chicken simmered in freshly roasted stone flower, fennel & black pepper gravy.", False, True, "18 min", "4.8", "/images/curry.jpg"),
                    ("Karaikudi Prawn Pepper Fry", "Seafood", "360.00", None, "Juicy coastal prawns tossed in spicy Karaikudi pepper masala & curry leaves.", False, True, "16 min", "4.8", "/images/tn_chicken_fry.jpg"),
                    ("Veechu Parotta (2 Pcs)", "Parottas", "110.00", None, "Paper-thin hand-flung flaky parottas served with hot Chettinad salna.", True, False, "10 min", "4.7", "/images/tn_parotta.jpg"),
                    ("Mutton Kola Urundai (4 Pcs)", "Starters", "220.00", None, "Traditional minced mutton balls spiced with roasted gram & cloves.", False, True, "14 min", "4.8", "/images/tn_chicken65.jpg"),
                ],
            },
        ]

        added_r = 0
        added_d = 0
        for rdata in more_restaurants:
            dishes = rdata.pop("dishes")
            rest, _ = Restaurant.objects.update_or_create(name=rdata["name"], defaults=rdata)
            added_r += 1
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
                added_d += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Added {added_r} more Tamil Nadu restaurants & {added_d} dishes! "
                f"TOTALS: {Restaurant.objects.count()} restaurants, {MenuItem.objects.count()} menu items."
            )
        )
