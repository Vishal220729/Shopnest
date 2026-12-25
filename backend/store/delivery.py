import math
import re
from decimal import Decimal

CITY_COORDS = {
    "Chennai": (13.0827, 80.2707),
    "Coimbatore": (11.0168, 76.9558),
    "Madurai": (9.9252, 78.1198),
    "Bengaluru": (12.9716, 77.5946),
    "Erode": (11.3410, 77.7172),
    "Villupuram": (11.9401, 79.4861),
    "Thoothukudi": (8.7642, 78.1348),
    "Salem": (11.6643, 78.1460),
    "Trichy": (10.7905, 78.7047),
    "Tirunelveli": (8.7139, 77.7567),
    "Karaikudi": (10.0731, 78.7804),
    "Thanjavur": (10.7870, 79.1378),
    "Kumbakonam": (10.9602, 79.3845),
    "Nagercoil": (8.1833, 77.4119),
    "Kallakurichi": (11.7384, 78.9639),
}

# Locality-level coordinates for accurate intra-city GPS calibration
LOCALITY_COORDS = {
    "tambaram": (12.9249, 80.1275),
    "chromepet": (12.9516, 80.1462),
    "velachery": (12.9815, 80.2180),
    "adyar": (13.0067, 80.2570),
    "besant nagar": (13.0002, 80.2668),
    "gandhi nagar": (13.0063, 80.2565),
    "mylapore": (13.0368, 80.2676),
    "t. nagar": (13.0418, 80.2341),
    "t nagar": (13.0418, 80.2341),
    "nungambakkam": (13.0569, 80.2425),
    "triplicane": (13.0588, 80.2757),
    "anna salai": (13.0604, 80.2610),
    "mount road": (13.0604, 80.2610),
    "anna nagar": (13.0850, 80.2101),
    "vadapalani": (13.0500, 80.2121),
    "kk nagar": (13.0410, 80.1994),
    "alandur": (13.0040, 80.2015),
    "guindy": (13.0067, 80.2206),
    "porur": (13.0382, 80.1565),
    "sholinganallur": (12.9010, 80.2279),
    "koramangala": (12.9352, 77.6245),
    "basavanagudi": (12.9406, 77.5738),
    "gandhi bazaar": (12.9447, 77.5707),
    "mavalli": (12.9547, 77.5855),
    "indiranagar": (12.9784, 77.6408),
    "rs puram": (11.0081, 76.9502),
    "peelamedu": (11.0285, 77.0028),
    "gandhipuram": (11.0183, 76.9665),
    "race course": (11.0023, 76.9746),
    "simmakkal": (9.9234, 78.1205),
    "tallakulam": (9.9325, 78.1337),
    "town hall road": (9.9163, 78.1173),
    "swarnapuri": (11.6761, 78.1370),
    "thillai nagar": (10.8226, 78.6854),
}

CITY_ALIASES = {
    "bangalore": "Bengaluru",
    "bengaluru": "Bengaluru",
    "tiruchirappalli": "Trichy",
    "trichy": "Trichy",
    "tuticorin": "Thoothukudi",
    "thoothukudi": "Thoothukudi",
    "kovai": "Coimbatore",
    "coimbatore": "Coimbatore",
    "chennai": "Chennai",
    "madras": "Chennai",
    "tambaram": "Chennai",
    "chromepet": "Chennai",
    "pallavaram": "Chennai",
    "avadi": "Chennai",
    "ambattur": "Chennai",
    "velachery": "Chennai",
    "adyar": "Chennai",
    "sholinganallur": "Chennai",
    "madurai": "Madurai",
    "erode": "Erode",
    "villupuram": "Villupuram",
    "viluppuram": "Villupuram",
    "salem": "Salem",
    "tirunelveli": "Tirunelveli",
    "nellai": "Tirunelveli",
    "karaikudi": "Karaikudi",
    "thanjavur": "Thanjavur",
    "tanjore": "Thanjavur",
    "kumbakonam": "Kumbakonam",
    "nagercoil": "Nagercoil",
    "kanyakumari": "Nagercoil",
    "kallakurichi": "Kallakurichi",
    "kallakkurichi": "Kallakurichi",
    "chinnasalem": "Kallakurichi",
    "ulundurpet": "Kallakurichi",
    "sankarapuram": "Kallakurichi",
    "thiyagadurugam": "Kallakurichi",
    "dindigul": "Madurai",
    "ambur": "Chennai",
}

PRODUCT_HUB_CITY = "Coimbatore"


def normalize_city(raw_city: str) -> str:
    """Return the canonical city matching the rightmost whole-word mention.

    Using the rightmost match prevents street names like
    'Trichy Main Road, Villupuram' from misclassifying Villupuram as Trichy.
    """
    if not raw_city:
        return ""
    low = str(raw_city).strip().lower()

    # Exact match fast path
    if low in CITY_ALIASES:
        return CITY_ALIASES[low]

    best_pos = -1
    best_len = -1
    best_canonical = ""
    for alias, canonical in CITY_ALIASES.items():
        pattern = r"\b" + re.escape(alias) + r"\b"
        for m in re.finditer(pattern, low):
            pos = m.end()
            if pos > best_pos or (pos == best_pos and len(alias) > best_len):
                best_pos = pos
                best_len = len(alias)
                best_canonical = canonical
    return best_canonical


def detect_restaurant_city(address: str) -> str:
    text = (address or "").strip()
    if "&" in text:
        primary = text.split("&", 1)[0].strip()
        found = normalize_city(primary)
        if found:
            return found
    return normalize_city(text) or "Chennai"


def detect_restaurant_coords(address: str) -> tuple:
    text = (address or "").strip()
    primary = text.split("&", 1)[0].strip() if "&" in text else text
    low_primary = primary.lower()
    for loc, coords in LOCALITY_COORDS.items():
        if loc in low_primary:
            return coords
    low = text.lower()
    for loc, coords in LOCALITY_COORDS.items():
        if loc in low:
            return coords
    city = detect_restaurant_city(text)
    return CITY_COORDS.get(city, CITY_COORDS["Chennai"])


def parse_valid_coords(lat_raw, lng_raw):
    try:
        if lat_raw in (None, "") or lng_raw in (None, ""):
            return None
        lat = float(lat_raw)
        lng = float(lng_raw)
        if not (math.isfinite(lat) and math.isfinite(lng)):
            return None
        if -90.0 <= lat <= 90.0 and -180.0 <= lng <= 180.0:
            return (lat, lng)
    except (TypeError, ValueError):
        return None
    return None


def find_nearest_city_from_coords(lat: float, lng: float) -> tuple:
    best_city = "Chennai"
    best_dist = float("inf")
    for name, coords in CITY_COORDS.items():
        d = haversine_km((lat, lng), coords)
        if d < best_dist:
            best_dist = d
            best_city = name
    return best_city, round(best_dist, 1)


def haversine_km(c1: tuple, c2: tuple) -> float:
    lat1, lon1 = c1
    lat2, lon2 = c2
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return r * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def estimate_restaurant_delivery(
    rest_address: str,
    user_city_raw: str,
    subtotal: Decimal = Decimal("0.00"),
    user_lat=None,
    user_lng=None,
):
    rest_city = detect_restaurant_city(rest_address)
    user_coords = parse_valid_coords(user_lat, user_lng)

    if user_coords:
        nearest_city, _ = find_nearest_city_from_coords(*user_coords)
        typed_city = normalize_city(user_city_raw)
        if typed_city and typed_city != nearest_city and haversine_km(user_coords, CITY_COORDS[typed_city]) > 80:
            # Explicit city differs significantly from coordinates — trust explicit city
            user_coords = None
            user_city = typed_city
            rest_coords = detect_restaurant_coords(rest_address)
            dist = 4.0 if user_city == rest_city else round(haversine_km(CITY_COORDS[user_city], CITY_COORDS[rest_city]), 1)
        else:
            user_city = typed_city or nearest_city
            rest_coords = detect_restaurant_coords(rest_address)
            dist = round(max(1.2, haversine_km(user_coords, rest_coords)), 1)
    else:
        user_city = normalize_city(user_city_raw) or rest_city
        if user_city == rest_city:
            dist = 4.0
        else:
            dist = round(haversine_km(CITY_COORDS[user_city], CITY_COORDS[rest_city]), 1)

    if user_city == rest_city:
        if user_coords:
            if dist <= 5.0:
                eta = "20–30 mins"
                base_fee = Decimal("25.00")
                free_above = Decimal("399.00")
                tier = "Local Fast"
            elif dist <= 12.0:
                eta = "30–40 mins"
                base_fee = Decimal("29.00")
                free_above = Decimal("399.00")
                tier = "Local Fast"
            else:
                eta = "40–55 mins"
                base_fee = Decimal("39.00")
                free_above = Decimal("499.00")
                tier = "City Express"
        else:
            eta = "25–35 mins"
            base_fee = Decimal("29.00")
            free_above = Decimal("399.00")
            tier = "Local Fast"
    else:
        if dist <= 110:
            eta = "55–85 mins"
            base_fee = Decimal("59.00")
            free_above = Decimal("699.00")
            tier = "Nearby Express"
        elif dist <= 260:
            eta = "2–4 hrs"
            base_fee = Decimal("99.00")
            free_above = Decimal("999.00")
            tier = "Intercity Express"
        else:
            eta = "Next Day (6–18 hrs)"
            base_fee = Decimal("149.00")
            free_above = Decimal("1499.00")
            tier = "Regional Dispatch"

    fee = Decimal("0.00") if (subtotal >= free_above and subtotal > 0) else base_fee
    return {
        "restaurant_city": rest_city,
        "user_city": user_city,
        "distance_km": dist,
        "estimated_time": eta,
        "base_delivery_fee": base_fee,
        "delivery_fee": fee,
        "free_delivery_above": free_above,
        "delivery_tier": tier,
        "is_local": user_city == rest_city,
        "calibrated_by_gps": bool(user_coords),
    }


def estimate_product_delivery(
    user_city_raw: str,
    subtotal: Decimal = Decimal("0.00"),
    user_lat=None,
    user_lng=None,
):
    user_coords = parse_valid_coords(user_lat, user_lng)
    if user_coords:
        nearest_city, _ = find_nearest_city_from_coords(*user_coords)
        typed_city = normalize_city(user_city_raw)
        if typed_city and typed_city != nearest_city and haversine_km(user_coords, CITY_COORDS[typed_city]) > 80:
            user_coords = None
            user_city = typed_city
            dist = 6.0 if user_city == PRODUCT_HUB_CITY else round(haversine_km(CITY_COORDS[user_city], CITY_COORDS[PRODUCT_HUB_CITY]), 1)
        else:
            user_city = typed_city or nearest_city
            dist = round(max(1.5, haversine_km(user_coords, CITY_COORDS[PRODUCT_HUB_CITY])), 1)
    else:
        user_city = normalize_city(user_city_raw) or PRODUCT_HUB_CITY
        if user_city == PRODUCT_HUB_CITY:
            dist = 6.0
        else:
            dist = round(haversine_km(CITY_COORDS[user_city], CITY_COORDS[PRODUCT_HUB_CITY]), 1)

    if user_city == PRODUCT_HUB_CITY:
        eta = "Same Day (3–5 hrs)"
        base_fee = Decimal("29.00")
        free_above = Decimal("499.00")
        tier = "Local Hub"
    elif dist <= 160:
        eta = "1 Day Delivery"
        base_fee = Decimal("49.00")
        free_above = Decimal("499.00")
        tier = "Express Shipping"
    else:
        eta = "2–3 Days Delivery"
        base_fee = Decimal("79.00")
        free_above = Decimal("999.00")
        tier = "Standard Shipping"

    fee = Decimal("0.00") if (subtotal == 0 or subtotal >= free_above) else base_fee
    return {
        "hub_city": PRODUCT_HUB_CITY,
        "user_city": user_city,
        "distance_km": dist,
        "estimated_time": eta,
        "base_delivery_fee": base_fee,
        "delivery_fee": fee,
        "free_delivery_above": free_above,
        "delivery_tier": tier,
        "calibrated_by_gps": bool(user_coords),
    }
