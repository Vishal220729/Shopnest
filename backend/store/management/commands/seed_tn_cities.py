from django.core.management.base import BaseCommand
from store.models import Category, MenuItem, Restaurant


class Command(BaseCommand):
    help = "Seed iconic restaurants across Chennai, Madurai, Bengaluru, Erode, Villupuram, Thoothukudi, Thanjavur, Kumbakonam & Nagercoil"

    def handle(self, *args, **options):
        for name, desc in [
            ("Bangalore Classics", "Iconic Bengaluru darshinis, benne masala dosa & Andhra dum biryanis"),
            ("Coastal & Seafood", "Fresh coastal vanjaram fish fry, prawn masala & pearl-city parottas"),
        ]:
            Category.objects.update_or_create(name=name, defaults={"category_type": "food", "description": desc})

        city_restaurants = [
            # ---------- CHENNAI ----------
            {
                "name": "Nair Mess (Triplicane)",
                "cuisine": "Coastal & Seafood",
                "tagline": "Chepauk's legendary banana-leaf meals, vanjaram fish fry & mutton chukka.",
                "description": "Hidden near Chepauk Stadium in Triplicane, Chennai — famous for decades for home-style banana-leaf meals paired with coconut-oil-fried vanjaram fish, nethili fry, and fiery mutton chukka.",
                "address": "Mohammed Abdullah 2nd Street, Triplicane, Chennai, Tamil Nadu",
                "delivery_time": "20–30 mins",
                "min_order": "149.00",
                "rating": "4.8",
                "reviews_count": 4650,
                "image_url": "/images/tn_rest_heritage.jpg",
                "banner_url": "/images/tn_rest_heritage.jpg",
                "is_open": True,
                "featured": True,
                "dishes": [
                    ("Vanjaram Fish Fry", "Seafood Specials", "240.00", None, "Thick slice of kingfish marinated in chilli-turmeric paste and shallow-fried in coconut oil.", False, True, "12 min", "4.9", "/images/tn_chicken_fry.jpg"),
                    ("Mutton Chukka Fry", "Non-Veg Sides", "220.00", None, "Tender peppery diced mutton slow-roasted with shallots & curry leaves.", False, True, "14 min", "4.8", "/images/tn_kothu.jpg"),
                    ("Prawn Pepper Fry", "Seafood Specials", "150.00", None, "Fresh coastal prawns sautéed crisp with black pepper & garlic.", False, True, "12 min", "4.8", "/images/tn_chicken65.jpg"),
                    ("Nethili Fish Fry", "Seafood Specials", "120.00", None, "Crunchy spiced anchovies fried golden to pair with sambar & fish curry rice.", False, False, "10 min", "4.7", "/images/tn_chicken65.jpg"),
                    ("Non-Veg Banana Leaf Meals", "Meals", "140.00", None, "Steamed rice with fish curry, mutton gravy, sambar, rasam, poriyal & buttermilk.", False, True, "10 min", "4.8", "/images/tn_thali.jpg"),
                ],
            },
            {
                "name": "Sukkubhai Biryani",
                "cuisine": "Biryani",
                "tagline": "Alandur's legendary charcoal-fired beef, mutton & chicken biryanis.",
                "description": "A Chennai landmark in Alandur celebrated for robust, generously spiced Muslim-wedding-style dum biryani served piping hot with rich brinjal katha and chilled onion raita.",
                "address": "MKN Road, Alandur, Chennai, Tamil Nadu",
                "delivery_time": "25–35 mins",
                "min_order": "199.00",
                "rating": "4.7",
                "reviews_count": 5120,
                "image_url": "/images/tn_rest_biryani.jpg",
                "banner_url": "/images/tn_rest_biryani.jpg",
                "is_open": True,
                "featured": True,
                "dishes": [
                    ("Sukkubhai Beef Biryani", "Signature Biryanis", "300.00", None, "Iconic slow-cooked Alandur dum biryani with tender spiced beef & aromatic rice.", False, True, "18 min", "4.9", "/images/tn_mutton_biryani.jpg"),
                    ("Sukkubhai Mutton Biryani", "Signature Biryanis", "400.00", None, "Generous portion of fragrant mutton dum biryani served with katha & raita.", False, True, "18 min", "4.8", "/images/tn_mutton_biryani.jpg"),
                    ("Sukkubhai Chicken Biryani", "Signature Biryanis", "300.00", None, "Classic Chennai-style spiced chicken dum biryani with egg.", False, True, "16 min", "4.7", "/images/biryani.jpg"),
                    ("Chicken 65", "Starters", "240.00", None, "Deep-fried crispy masala boneless chicken chunks.", False, False, "14 min", "4.7", "/images/tn_chicken65.jpg"),
                ],
            },

            # ---------- MADURAI ----------
            {
                "name": "Konar Mess (Simmakkal)",
                "cuisine": "Madurai Special",
                "tagline": "Original Simmakkal creator of the legendary 3-layer Mutton Kari Dosa.",
                "description": "Madurai's iconic heritage eatery established decades ago at Simmakkal, famous across South India for thick egg-and-keema Mutton Kari Dosa, mutton kola urundai, and bold late-night kothu.",
                "address": "Simmakkal, Madurai, Tamil Nadu",
                "delivery_time": "20–30 mins",
                "min_order": "149.00",
                "rating": "4.8",
                "reviews_count": 4890,
                "image_url": "/images/tn_rest_heritage.jpg",
                "banner_url": "/images/tn_rest_heritage.jpg",
                "is_open": True,
                "featured": True,
                "dishes": [
                    ("Original Mutton Kari Dosa", "Madurai Icons", "280.00", None, "Thick soft dosa layered with beaten egg and richly spiced minced mutton kari.", False, True, "14 min", "4.9", "/images/dosa.jpg"),
                    ("Chicken Kari Dosa", "Madurai Icons", "240.00", None, "Simmakkal specialty thick dosa topped with spiced minced chicken & egg.", False, False, "14 min", "4.7", "/images/dosa.jpg"),
                    ("Mutton Kothu Parotta", "Parottas", "290.00", None, "Flaky parottas minced on a hot tawa with fiery mutton kari, eggs & salna.", False, True, "15 min", "4.8", "/images/tn_parotta.jpg"),
                    ("Mutton Kola Urundai", "Starters", "190.00", None, "Crisp spiced minced mutton meatballs seasoned with cloves & roasted gram.", False, True, "12 min", "4.8", "/images/tn_chicken65.jpg"),
                    ("Onion Kudal Roast", "Madurai Specials", "260.00", None, "Traditional peppery Madurai offal roast cooked with crispy shallots.", False, False, "16 min", "4.6", "/images/tn_kothu.jpg"),
                ],
            },

            # ---------- BENGALURU ----------
            {
                "name": "MTR — Mavalli Tiffin Rooms",
                "cuisine": "Bangalore Classics",
                "tagline": "Bengaluru's century-old institution since 1924, home of Rava Idli.",
                "description": "Founded near Lalbagh in 1924, Mavalli Tiffin Rooms invented the iconic Rava Idli and serves golden ghee-dripping masala dosas, aromatic Bisi Bele Bath, and brass-cup filter coffee.",
                "address": "Lalbagh Road, Mavalli, Bengaluru, Karnataka",
                "delivery_time": "20–30 mins",
                "min_order": "99.00",
                "rating": "4.9",
                "reviews_count": 7840,
                "image_url": "/images/tn_rest_veg.jpg",
                "banner_url": "/images/tn_rest_veg.jpg",
                "is_open": True,
                "featured": True,
                "dishes": [
                    ("MTR Rava Idli", "Heritage Icons", "160.00", None, "The original MTR invention — soft spiced semolina idli with cashews, served with pure ghee & potato sagu.", True, True, "10 min", "4.9", "/images/idli.jpg"),
                    ("Classic Masala Dosa", "Heritage Icons", "140.00", None, "Thick golden crisp ghee-roasted dosa filled with mildly spiced potato palya & red chutney.", True, True, "12 min", "4.9", "/images/dosa.jpg"),
                    ("Bisi Bele Bath", "Karnataka Classics", "125.00", None, "Hot comforting rice-lentil-vegetable medley simmered with signature MTR spice powder & ghee.", True, True, "10 min", "4.8", "/images/tn_thali.jpg"),
                    ("Filter Coffee", "Beverages", "45.00", None, "Rich traditional South Indian decoction coffee served in silver-finish tumbler & davara.", True, True, "5 min", "4.9", "/images/coffee.jpg"),
                ],
            },
            {
                "name": "Vidyarthi Bhavan",
                "cuisine": "Bangalore Classics",
                "tagline": "Basavanagudi's timeless butter-crispy Masale Dose since 1943.",
                "description": "A cherished heritage landmark in Gandhi Bazaar, Bengaluru — renowned since 1943 for thick, intensely crispy butter-drenched Masale Dose, Uddina Vade, and Chow Chow Bath.",
                "address": "Gandhi Bazaar, Basavanagudi, Bengaluru, Karnataka",
                "delivery_time": "20–30 mins",
                "min_order": "99.00",
                "rating": "4.9",
                "reviews_count": 8240,
                "image_url": "/images/tn_rest_cafe.jpg",
                "banner_url": "/images/tn_rest_cafe.jpg",
                "is_open": True,
                "featured": True,
                "dishes": [
                    ("Vidyarthi Masale Dose", "Signatures", "95.00", None, "Iconic thick crisp golden butter masala dosa served with fresh coconut chutney.", True, True, "12 min", "4.9", "/images/dosa.jpg"),
                    ("Plain Dose", "Signatures", "90.00", None, "Richly crisped heritage plain dose brushed with white butter.", True, False, "10 min", "4.7", "/images/dosa.jpg"),
                    ("Uddina Vade (Medu Vada)", "Tiffin", "50.00", None, "Crisp airy lentil vada fried fresh in batches.", True, True, "8 min", "4.8", "/images/tn_vada.jpg"),
                    ("Chow Chow Bath", "Combos", "100.00", None, "Sweet pineapple Kesari Bath paired with spicy savory Khara Bath.", True, True, "8 min", "4.8", "/images/tn_thali.jpg"),
                    ("Filter Coffee", "Beverages", "30.00", None, "Strong Basavanagudi heritage filter coffee.", True, True, "5 min", "4.8", "/images/coffee.jpg"),
                ],
            },
            {
                "name": "Meghana Foods",
                "cuisine": "Biryani",
                "tagline": "Bengaluru's undisputed crowd favorite for Boneless Chicken Biryani.",
                "description": "Famous across Koramangala, Indiranagar, and Jayanagar in Bengaluru for aromatic Andhra-style fiery boneless chicken biryani cooked with bold spices and cashews.",
                "address": "Koramangala 5th Block, Bengaluru, Karnataka",
                "delivery_time": "25–35 mins",
                "min_order": "249.00",
                "rating": "4.8",
                "reviews_count": 9620,
                "image_url": "/images/tn_rest_biryani.jpg",
                "banner_url": "/images/tn_rest_biryani.jpg",
                "is_open": True,
                "featured": True,
                "dishes": [
                    ("Meghana Special Boneless Chicken Biryani", "Signature Biryanis", "360.00", None, "Legendary spicy fragrant rice crowned with saucy tender boneless chicken chunks.", False, True, "18 min", "4.9", "/images/biryani.jpg"),
                    ("Mutton Biryani", "Signature Biryanis", "440.00", None, "Slow-cooked aromatic Andhra mutton biryani served with raita & sherwa.", False, True, "20 min", "4.8", "/images/tn_mutton_biryani.jpg"),
                    ("Chicken 65 (Boneless)", "Starters", "365.00", None, "Spicy crispy boneless Andhra chicken tossed with green chillies & curry leaves.", False, True, "15 min", "4.8", "/images/tn_chicken65.jpg"),
                ],
            },

            # ---------- ERODE ----------
            {
                "name": "Kongu Parotta Stall (Erode)",
                "cuisine": "Kongu Cuisine",
                "tagline": "Erode's cult-favorite flaky parotta, salna & pichi potta kozhi.",
                "description": "A celebrated Perundurai Road legend in Erode drawing packed crowds every evening for ultra-flaky parottas bathed in rich aromatic salna and peppery shredded chicken.",
                "address": "Perundurai Road, Erode, Tamil Nadu",
                "delivery_time": "15–25 mins",
                "min_order": "99.00",
                "rating": "4.8",
                "reviews_count": 2940,
                "image_url": "/images/tn_rest_heritage.jpg",
                "banner_url": "/images/tn_rest_heritage.jpg",
                "is_open": True,
                "featured": False,
                "dishes": [
                    ("Flaky Kongu Parotta (2 Pcs)", "Parottas", "50.00", None, "Soft hand-layered flaky parottas served with Erode's famous spicy salna.", True, True, "8 min", "4.9", "/images/tn_parotta.jpg"),
                    ("Chicken Kothu Parotta", "Parottas", "180.00", None, "Minced parotta tossed hot with juicy spiced chicken, egg & rich gravy.", False, True, "12 min", "4.8", "/images/tn_parotta.jpg"),
                    ("Pichi Potta Kozhi", "Starters", "210.00", None, "Tender shredded chicken pan-fried with black pepper, shallots & curry leaves.", False, True, "14 min", "4.8", "/images/tn_chicken_fry.jpg"),
                    ("Erode Chicken Biryani", "Biryanis", "200.00", None, "Homestyle fragrant Kongu chicken biryani.", False, False, "15 min", "4.7", "/images/biryani.jpg"),
                ],
            },
            {
                "name": "Biryanipalayam (Erode)",
                "cuisine": "Biryani",
                "tagline": "Authentic Nikkah-style biryani with homemade Kongu masalas.",
                "description": "Erode's beloved biryani house crafting preservative-free, traditional wedding-style mutton and chicken biryanis paired with smoky grilled barbecue platters.",
                "address": "Brough Road, Erode, Tamil Nadu",
                "delivery_time": "20–30 mins",
                "min_order": "149.00",
                "rating": "4.7",
                "reviews_count": 2180,
                "image_url": "/images/tn_rest_biryani.jpg",
                "banner_url": "/images/tn_rest_biryani.jpg",
                "is_open": True,
                "featured": False,
                "dishes": [
                    ("Nikkah Mutton Biryani", "Biryanis", "320.00", None, "Pure homemade-masala mutton dum biryani with brinjal thokku & onion raita.", False, True, "18 min", "4.8", "/images/tn_mutton_biryani.jpg"),
                    ("Nikkah Chicken Biryani", "Biryanis", "210.00", None, "Fragrant wedding-style chicken biryani cooked slowly over gentle heat.", False, True, "16 min", "4.7", "/images/biryani.jpg"),
                    ("Smoky Grill Chicken (Half)", "Grill & BBQ", "260.00", None, "Char-grilled spiced chicken served with garlic mayo & kuboos.", False, True, "18 min", "4.7", "/images/tn_chicken_fry.jpg"),
                ],
            },

            # ---------- VILLUPURAM ----------
            {
                "name": "Yaa Mohaideen Briyani (Villupuram)",
                "cuisine": "Biryani",
                "tagline": "Bold, fiery dum biryani favorite opposite Villupuram New Bus Stand.",
                "description": "A crowd-pulling biryani hotspot on Trichy Main Road, Villupuram serving generously portioned long-grain spiced mutton and chicken biryanis with tangy brinjal gravy.",
                "address": "Trichy Main Road, Opp. New Bus Stand, Villupuram, Tamil Nadu",
                "delivery_time": "20–30 mins",
                "min_order": "149.00",
                "rating": "4.7",
                "reviews_count": 2740,
                "image_url": "/images/tn_rest_biryani.jpg",
                "banner_url": "/images/tn_rest_biryani.jpg",
                "is_open": True,
                "featured": False,
                "dishes": [
                    ("Special Mutton Biryani", "Signature Biryanis", "380.00", None, "Signature heavily-spiced long-grain mutton dum biryani with brinjal curry.", False, True, "18 min", "4.8", "/images/tn_mutton_biryani.jpg"),
                    ("Special Chicken Biryani", "Signature Biryanis", "240.00", None, "Fragrant masala chicken biryani served with boiled egg & raita.", False, True, "15 min", "4.7", "/images/biryani.jpg"),
                    ("Chicken 65", "Starters", "190.00", None, "Crispy spiced red boneless chicken chunks.", False, True, "12 min", "4.6", "/images/tn_chicken65.jpg"),
                ],
            },
            {
                "name": "Velan Mess (Villupuram)",
                "cuisine": "Chettinad",
                "tagline": "Legendary Villupuram town mess for country chicken & kothu parotta.",
                "description": "One of Villupuram's most respected local dining spots serving hearty non-vegetarian banana-leaf meals, homestyle pepper gravies, and piping-hot evening parottas.",
                "address": "Nehruji Road, Town Center, Villupuram, Tamil Nadu",
                "delivery_time": "20–30 mins",
                "min_order": "120.00",
                "rating": "4.6",
                "reviews_count": 1860,
                "image_url": "/images/tn_rest_heritage.jpg",
                "banner_url": "/images/tn_rest_heritage.jpg",
                "is_open": True,
                "featured": False,
                "dishes": [
                    ("Non-Veg Meals", "Meals", "170.00", None, "Steamed rice with country chicken gravy, fish kulambu, mutton bone rasam & poriyal.", False, True, "12 min", "4.8", "/images/tn_thali.jpg"),
                    ("Chettinad Chicken Gravy", "Gravies", "220.00", None, "Robust roasted-spice chicken curry pairs perfectly with parotta or rice.", False, True, "14 min", "4.7", "/images/curry.jpg"),
                    ("Chicken Kothu Parotta", "Parottas", "160.00", None, "Chopped flaky parotta sizzled with egg, chicken gravy & shallots.", False, False, "12 min", "4.7", "/images/tn_parotta.jpg"),
                    ("Plain Dosa", "Tiffin", "60.00", None, "Crisp golden homestyle dosa served with salna & chutney.", True, False, "10 min", "4.6", "/images/dosa.jpg"),
                ],
            },
            {
                "name": "Saravana Mess (Villupuram)",
                "cuisine": "South Indian Veg",
                "tagline": "Decades-old firewood-cooked (virakadupu) traditional Villupuram meals.",
                "description": "A nostalgic heritage mess in Villupuram cherished for slow hearth-cooked meals, fresh vegetable kootu, aromatic sambar, and budget-friendly crisp dosas.",
                "address": "Hospital Road, Villupuram, Tamil Nadu",
                "delivery_time": "15–25 mins",
                "min_order": "99.00",
                "rating": "4.7",
                "reviews_count": 1520,
                "image_url": "/images/tn_rest_veg.jpg",
                "banner_url": "/images/tn_rest_veg.jpg",
                "is_open": True,
                "featured": False,
                "dishes": [
                    ("Traditional Virakadupu Meals", "Meals", "130.00", None, "Wholesome firewood-cooked banana-leaf lunch with sambar, rasam, kootu & curd.", True, True, "10 min", "4.8", "/images/tn_thali.jpg"),
                    ("Masala Dosa", "Tiffin", "90.00", None, "Classic crisp golden masala dosa with fresh coconut chutney.", True, True, "10 min", "4.7", "/images/dosa.jpg"),
                    ("Filter Coffee", "Beverages", "35.00", None, "Piping hot village-style filter coffee.", True, False, "5 min", "4.7", "/images/coffee.jpg"),
                ],
            },

            # ---------- THOOTHUKUDI (TUTICORIN) ----------
            {
                "name": "Hotel Aandavar (Thoothukudi)",
                "cuisine": "Coastal & Seafood",
                "tagline": "Pearl City's famous fiery oil parotta & spicy mutton gravies.",
                "description": "Always buzzing on Ettayapuram Road in Thoothukudi — revered by locals for crispy-soft oil parottas soaked in peppery dark salna and succulent mutton sukka.",
                "address": "Ettayapuram Road, Kurunchi Nagar, Thoothukudi, Tamil Nadu",
                "delivery_time": "20–30 mins",
                "min_order": "99.00",
                "rating": "4.8",
                "reviews_count": 3140,
                "image_url": "/images/tn_rest_heritage.jpg",
                "banner_url": "/images/tn_rest_heritage.jpg",
                "is_open": True,
                "featured": True,
                "dishes": [
                    ("Thoothukudi Poricha Parotta (2 Pcs)", "Parottas", "60.00", None, "Crisp golden fried flaky parotta served with iconic fiery dark salna.", True, True, "10 min", "4.9", "/images/tn_parotta.jpg"),
                    ("Bun Parotta (2 Pcs)", "Parottas", "90.00", None, "Soft fluffy layered bun parotta best enjoyed dipped in mutton gravy.", True, True, "10 min", "4.8", "/images/tn_parotta.jpg"),
                    ("Mutton Chukka Pepper Fry", "Starters", "260.00", None, "Slow-cooked tender mutton loaded with black pepper & roasted shallots.", False, True, "16 min", "4.8", "/images/tn_kothu.jpg"),
                    ("Chicken 65", "Starters", "190.00", None, "Crispy spiced chicken bites.", False, False, "12 min", "4.7", "/images/tn_chicken65.jpg"),
                ],
            },
            {
                "name": "Thamira Restaurant (Thoothukudi)",
                "cuisine": "Coastal & Seafood",
                "tagline": "Family dining favorite for fresh port-city fish fry & dum biryani.",
                "description": "Located near New Bus Stand in Polpettai East, Thoothukudi — renowned for freshly caught coastal fish fry, prawn biryani, and comforting family platters.",
                "address": "Polpettai East, Near New Bus Stand, Thoothukudi, Tamil Nadu",
                "delivery_time": "25–35 mins",
                "min_order": "149.00",
                "rating": "4.7",
                "reviews_count": 2380,
                "image_url": "/images/tn_rest_biryani.jpg",
                "banner_url": "/images/tn_rest_biryani.jpg",
                "is_open": True,
                "featured": False,
                "dishes": [
                    ("Coastal Fish Fry (Seer / Vanthal)", "Seafood", "240.00", None, "Fresh morning catch marinated in fiery coastal masala and tawa-fried.", False, True, "14 min", "4.9", "/images/tn_chicken_fry.jpg"),
                    ("Prawn Biryani", "Biryanis", "280.00", None, "Fragrant spiced biryani studded with juicy Thoothukudi prawns.", False, True, "18 min", "4.8", "/images/biryani.jpg"),
                    ("Mutton Biryani", "Biryanis", "340.00", None, "Traditional coastal clay-pot mutton biryani.", False, True, "18 min", "4.8", "/images/tn_mutton_biryani.jpg"),
                    ("Squid (Kanava) Pepper Fry", "Seafood", "290.00", None, "Tender coastal squid tossed with cracked pepper, garlic & curry leaves.", False, False, "15 min", "4.7", "/images/tn_kothu.jpg"),
                ],
            },

            # ---------- THANJAVUR, KUMBAKONAM, NAGERCOIL ----------
            {
                "name": "Sathars Restaurant",
                "cuisine": "Biryani",
                "tagline": "Thanjavur's iconic multi-cuisine family dining on Gandhiji Road.",
                "description": "A long-standing favorite in Thanjavur famous for aromatic dum biryanis, Dragon Chicken, crisp butter naan, and rich North & South Indian curries.",
                "address": "Gandhiji Road, South Rampart, Thanjavur, Tamil Nadu",
                "delivery_time": "20–30 mins",
                "min_order": "149.00",
                "rating": "4.7",
                "reviews_count": 3290,
                "image_url": "/images/tn_rest_heritage.jpg",
                "banner_url": "/images/tn_rest_heritage.jpg",
                "is_open": True,
                "featured": False,
                "dishes": [
                    ("Thanjavur Chicken Biryani", "Biryanis", "240.00", None, "Classic Thanjavur spiced chicken biryani with raita & brinjal gravy.", False, True, "16 min", "4.8", "/images/biryani.jpg"),
                    ("Thanjavur Mutton Biryani", "Biryanis", "350.00", None, "Rich tender mutton biryani cooked gently with heritage delta spices.", False, True, "18 min", "4.8", "/images/tn_mutton_biryani.jpg"),
                    ("Dragon Chicken", "Starters", "275.00", None, "Crispy chicken strips tossed in fiery sweet-spicy red chilli sauce & cashews.", False, True, "14 min", "4.8", "/images/tn_chicken_fry.jpg"),
                    ("Butter Chicken w/ Naan", "Main Course", "260.00", None, "Creamy tomato-butter chicken masala served with soft tandoori butter naan.", False, False, "16 min", "4.7", "/images/curry.jpg"),
                ],
            },
            {
                "name": "Kumbakonam Degree Coffee House",
                "cuisine": "South Indian Veg",
                "tagline": "Authentic brass-davara degree coffee & heritage tiffin bites.",
                "description": "Celebrating Kumbakonam's timeless coffee culture with pure unprocessed farm milk, freshly roasted chicory-blend decoction, crisp vada, and warm evening snacks.",
                "address": "Big Bazaar Street, Kumbakonam, Tamil Nadu",
                "delivery_time": "15–25 mins",
                "min_order": "60.00",
                "rating": "4.8",
                "reviews_count": 4180,
                "image_url": "/images/tn_rest_cafe.jpg",
                "banner_url": "/images/tn_rest_cafe.jpg",
                "is_open": True,
                "featured": False,
                "dishes": [
                    ("Kumbakonam Degree Filter Coffee", "Coffee", "35.00", None, "First-degree decoction blended frothy with pure farm-fresh milk.", True, True, "5 min", "4.9", "/images/coffee.jpg"),
                    ("Cold Badam Milk", "Cold Drinks", "110.00", None, "Chilled saffron-almond milk garnished with crushed pistachios.", True, True, "5 min", "4.8", "/images/shake.jpg"),
                    ("Medhu Vada (2 Pcs)", "Snacks", "40.00", None, "Crisp golden lentil vadas with coconut chutney.", True, False, "6 min", "4.7", "/images/tn_vada.jpg"),
                ],
            },
            {
                "name": "Hotel Arya Bhavan",
                "cuisine": "South Indian Veg",
                "tagline": "Nagercoil's pure-veg landmark for Sadhya meals & coconut boli.",
                "description": "A cherished vegetarian dining hall on Court Road in Nagercoil blending Tamil Nadu and Kerala coastal flavors with crisp dosas, banana-leaf sadhya, and sweet coconut boli.",
                "address": "Court Road, Nagercoil, Kanyakumari District, Tamil Nadu",
                "delivery_time": "20–30 mins",
                "min_order": "99.00",
                "rating": "4.7",
                "reviews_count": 2910,
                "image_url": "/images/tn_rest_veg.jpg",
                "banner_url": "/images/tn_rest_veg.jpg",
                "is_open": True,
                "featured": False,
                "dishes": [
                    ("Banana Leaf Veg Sadhya", "Meals", "190.00", None, "Traditional Nagercoil-style feast with avial, olan, sambar, parippu, rasam & payasam.", True, True, "14 min", "4.8", "/images/tn_thali.jpg"),
                    ("Andhra Masala Dosai", "Dosas", "145.00", None, "Crisp roast dosa coated in fiery spicy chutney and filled with potato masala.", True, True, "12 min", "4.7", "/images/dosa.jpg"),
                    ("Sweet Coconut Boli", "Desserts", "55.00", None, "Soft golden flatbread stuffed with caramelized grated coconut & cardamom.", True, True, "6 min", "4.8", "/images/tn_dessert.jpg"),
                ],
            },
        ]

        added_r = 0
        added_d = 0
        for rdata in city_restaurants:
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
                f"Seeded {added_r} city restaurants & {added_d} dishes! "
                f"TOTALS: {Restaurant.objects.count()} restaurants, {MenuItem.objects.count()} menu items."
            )
        )
