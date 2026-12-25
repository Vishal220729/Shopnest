from decimal import Decimal, InvalidOperation
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from django.db import transaction
from django.db.models import Count, Q, Sum
from rest_framework import status, viewsets
from rest_framework.decorators import api_view, parser_classes, permission_classes
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenRefreshView

from .delivery import estimate_product_delivery, estimate_restaurant_delivery
from .models import (
    Address,
    CartItem,
    Category,
    ContactMessage,
    MenuItem,
    NewsletterSubscription,
    Order,
    OrderItem,
    Product,
    Restaurant,
    UserProfile,
)
from .permissions import IsAdminUserRole, IsManagerOrAdmin, get_user_role
from .serializers import (
    AddressSerializer,
    CartItemSerializer,
    CategorySerializer,
    ContactMessageSerializer,
    MenuItemSerializer,
    NewsletterSerializer,
    OrderSerializer,
    ProductSerializer,
    RegisterSerializer,
    RestaurantListSerializer,
    RestaurantSerializer,
    UserSerializer,
    resolve_image,
)


def _jwt_payload(user):
    refresh = RefreshToken.for_user(user)
    return {
        "access": str(refresh.access_token),
        "refresh": str(refresh),
        "token": str(refresh.access_token),  # convenience alias
        "user": UserSerializer(user).data,
    }


def _cart_payload(user, request):
    user_city = request.query_params.get("user_city", "").strip()
    user_lat = request.query_params.get("user_lat")
    user_lng = request.query_params.get("user_lng")
    if not user_city:
        prof = getattr(user, "profile", None)
        user_city = prof.city if prof and prof.city else ""

    qs = CartItem.objects.filter(user=user).select_related("product__category", "menu_item__restaurant")
    serializer = CartItemSerializer(qs, many=True, context={"request": request})
    items = serializer.data

    product_items = [i for i in items if i["item_type"] == "product"]
    rest_map = {}
    for i in items:
        if i["item_type"] == "dish" and i["restaurant_id"]:
            rid = i["restaurant_id"]
            if rid not in rest_map:
                rest_obj = next((c.menu_item.restaurant for c in qs if c.menu_item and c.menu_item.restaurant_id == rid), None)
                rest_map[rid] = {
                    "restaurant_id": rid,
                    "restaurant_name": i["restaurant_name"],
                    "restaurant_address": rest_obj.address if rest_obj else "",
                    "items": [],
                    "subtotal": Decimal("0.00"),
                }
            rest_map[rid]["items"].append(i)
            rest_map[rid]["subtotal"] += Decimal(str(i["line_total"]))

    product_subtotal = sum((Decimal(str(i["line_total"])) for i in product_items), Decimal("0.00"))
    prod_delivery_info = estimate_product_delivery(user_city, product_subtotal, user_lat=user_lat, user_lng=user_lng)
    product_delivery = prod_delivery_info["delivery_fee"] if product_items else Decimal("0.00")

    restaurant_groups = []
    rest_delivery_total = Decimal("0.00")
    for g in rest_map.values():
        dinfo = estimate_restaurant_delivery(g["restaurant_address"], user_city, g["subtotal"], user_lat=user_lat, user_lng=user_lng)
        fee = dinfo["delivery_fee"]
        rest_delivery_total += fee
        restaurant_groups.append({
            "restaurant_id": g["restaurant_id"],
            "restaurant_name": g["restaurant_name"],
            "items": g["items"],
            "subtotal": g["subtotal"],
            "delivery_fee": fee,
            "free_delivery_above": dinfo["free_delivery_above"],
            "estimated_time": dinfo["estimated_time"],
            "distance_km": dinfo["distance_km"],
            "delivery_tier": dinfo["delivery_tier"],
            "restaurant_city": dinfo["restaurant_city"],
            "is_local": dinfo["is_local"],
            "total": g["subtotal"] + fee,
        })

    subtotal = product_subtotal + sum((g["subtotal"] for g in restaurant_groups), Decimal("0.00"))
    delivery_fee = product_delivery + rest_delivery_total
    total = subtotal + delivery_fee
    count = sum(i["quantity"] for i in items)

    return {
        "user_city": user_city or "Coimbatore",
        "items": items,
        "product_items": product_items,
        "product_subtotal": product_subtotal,
        "product_delivery_fee": product_delivery,
        "product_delivery_info": prod_delivery_info,
        "restaurant_groups": restaurant_groups,
        "count": count,
        "subtotal": subtotal,
        "delivery_fee": delivery_fee,
        "free_delivery_threshold": prod_delivery_info["free_delivery_above"],
        "total": total,
        "order_count_preview": (1 if product_items else 0) + len(restaurant_groups),
    }


@api_view(["GET"])
@permission_classes([AllowAny])
def health(request):
    return Response({
        "app": "SHOPNEST",
        "status": "ok",
        "products": Product.objects.filter(is_active=True).count(),
        "restaurants": Restaurant.objects.count(),
        "menu_items": MenuItem.objects.filter(is_available=True).count(),
        "categories": Category.objects.count(),
    })


@api_view(["POST"])
@permission_classes([AllowAny])
def register_view(request):
    serializer = RegisterSerializer(data=request.data)
    if not serializer.is_valid():
        first_err = next(iter(serializer.errors.values()))
        msg = first_err[0] if isinstance(first_err, list) else str(first_err)
        return Response({"error": str(msg), "details": serializer.errors}, status=status.HTTP_400_BAD_REQUEST)
    user = serializer.save()
    return Response(_jwt_payload(user), status=status.HTTP_201_CREATED)


@api_view(["POST"])
@permission_classes([AllowAny])
def login_view(request):
    identifier = str(request.data.get("email") or request.data.get("username") or "").strip()
    password = str(request.data.get("password") or "")
    if not identifier or not password:
        return Response({"error": "Please enter your email/username and password."}, status=status.HTTP_400_BAD_REQUEST)

    username = identifier
    if "@" in identifier:
        matched = User.objects.filter(email__iexact=identifier).first()
        if matched:
            username = matched.username

    user = authenticate(username=username, password=password)
    if not user:
        return Response({"error": "Invalid email/username or password."}, status=status.HTTP_401_UNAUTHORIZED)
    if not user.is_active:
        return Response({"error": "This account has been deactivated. Contact support."}, status=status.HTTP_403_FORBIDDEN)
    UserProfile.objects.get_or_create(user=user)
    return Response(_jwt_payload(user))


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def logout_view(request):
    return Response({"message": "Logged out successfully."})


@api_view(["GET", "PATCH"])
@permission_classes([IsAuthenticated])
def me_view(request):
    profile, _ = UserProfile.objects.get_or_create(user=request.user)
    if request.method == "PATCH":
        u = request.user
        for field in ("first_name", "last_name"):
            if field in request.data:
                setattr(u, field, str(request.data[field]).strip()[:80])
        if "email" in request.data:
            new_email = str(request.data["email"]).strip().lower()
            if new_email and User.objects.filter(email__iexact=new_email).exclude(pk=u.pk).exists():
                return Response({"error": "That email is already in use."}, status=status.HTTP_400_BAD_REQUEST)
            if new_email:
                u.email = new_email
        u.save()
        for field in ("phone", "default_address", "city", "pincode"):
            if field in request.data:
                setattr(profile, field, str(request.data[field]).strip())
        profile.save()
    return Response(UserSerializer(request.user).data)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def change_password_view(request):
    old_pw = str(request.data.get("old_password", ""))
    new_pw = str(request.data.get("new_password", ""))
    confirm_pw = str(request.data.get("confirm_password", ""))
    if not request.user.check_password(old_pw):
        return Response({"error": "Current password is incorrect."}, status=status.HTTP_400_BAD_REQUEST)
    if confirm_pw and new_pw != confirm_pw:
        return Response({"error": "New passwords do not match."}, status=status.HTTP_400_BAD_REQUEST)
    try:
        validate_password(new_pw, user=request.user)
    except DjangoValidationError as e:
        return Response({"error": e.messages[0]}, status=status.HTTP_400_BAD_REQUEST)
    request.user.set_password(new_pw)
    request.user.save()
    return Response({"message": "Password updated successfully."})


@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def address_list_view(request):
    if request.method == "GET":
        qs = Address.objects.filter(user=request.user)
        return Response(AddressSerializer(qs, many=True).data)
    serializer = AddressSerializer(data=request.data)
    if not serializer.is_valid():
        return Response({"error": str(next(iter(serializer.errors.values()))[0])}, status=status.HTTP_400_BAD_REQUEST)
    if serializer.validated_data.get("is_default"):
        Address.objects.filter(user=request.user).update(is_default=False)
    obj = serializer.save(user=request.user)
    return Response(AddressSerializer(obj).data, status=status.HTTP_201_CREATED)


@api_view(["PATCH", "DELETE"])
@permission_classes([IsAuthenticated])
def address_detail_view(request, pk):
    obj = Address.objects.filter(pk=pk, user=request.user).first()
    if not obj:
        return Response({"error": "Address not found."}, status=status.HTTP_404_NOT_FOUND)
    if request.method == "DELETE":
        obj.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
    serializer = AddressSerializer(obj, data=request.data, partial=True)
    if not serializer.is_valid():
        return Response({"error": str(next(iter(serializer.errors.values()))[0])}, status=status.HTTP_400_BAD_REQUEST)
    if serializer.validated_data.get("is_default"):
        Address.objects.filter(user=request.user).exclude(pk=obj.pk).update(is_default=False)
    serializer.save()
    return Response(serializer.data)


@api_view(["GET"])
@permission_classes([AllowAny])
def home_view(request):
    categories = Category.objects.annotate(
        product_count=Count("products", filter=Q(products__is_active=True))
    ).order_by("category_type", "name")
    featured_products = Product.objects.filter(is_active=True).select_related("category").order_by("-featured", "-rating")[:8]
    bestseller_products = Product.objects.filter(is_active=True).select_related("category").order_by("-reviews_count", "-rating")[:4]
    offers = Product.objects.filter(is_active=True, original_price__isnull=False).select_related("category")[:4]
    restaurants = Restaurant.objects.prefetch_related("menu_items").order_by("-featured", "-rating")[:6]
    bestseller_dishes = MenuItem.objects.filter(is_available=True, is_bestseller=True).select_related("restaurant")[:6]
    return Response({
        "categories": CategorySerializer(categories, many=True).data,
        "products": ProductSerializer(featured_products, many=True, context={"request": request}).data,
        "best_sellers": ProductSerializer(bestseller_products, many=True, context={"request": request}).data,
        "offers": ProductSerializer(offers, many=True, context={"request": request}).data,
        "restaurants": RestaurantListSerializer(restaurants, many=True, context={"request": request}).data,
        "bestsellers": MenuItemSerializer(bestseller_dishes, many=True, context={"request": request}).data,
        "stats": {
            "products": Product.objects.filter(is_active=True).count(),
            "restaurants": Restaurant.objects.count(),
            "dishes": MenuItem.objects.filter(is_available=True).count(),
            "orders": Order.objects.count(),
            "users": User.objects.count(),
        },
    })


@api_view(["GET"])
@permission_classes([AllowAny])
def category_list(request):
    qs = Category.objects.annotate(
        product_count=Count("products", filter=Q(products__is_active=True))
    )
    ctype = request.query_params.get("type")
    if ctype:
        qs = qs.filter(category_type=ctype)
    return Response(CategorySerializer(qs, many=True).data)


@api_view(["GET"])
@permission_classes([AllowAny])
def product_list(request):
    qs = Product.objects.filter(is_active=True).select_related("category")
    search = request.query_params.get("search", "").strip()
    category = request.query_params.get("category", "").strip()
    featured = request.query_params.get("featured", "").strip()
    min_price = request.query_params.get("min_price", "").strip()
    max_price = request.query_params.get("max_price", "").strip()
    sort = request.query_params.get("sort", "featured").strip()

    if search:
        qs = qs.filter(
            Q(name__icontains=search) | Q(brand__icontains=search) | Q(description__icontains=search) | Q(category__name__icontains=search)
        )
    if category and category != "all":
        if category.isdigit():
            qs = qs.filter(category_id=int(category))
        else:
            qs = qs.filter(category__slug=category)
    if featured == "true":
        qs = qs.filter(featured=True)
    if min_price:
        try:
            qs = qs.filter(price__gte=Decimal(min_price))
        except InvalidOperation:
            pass
    if max_price:
        try:
            qs = qs.filter(price__lte=Decimal(max_price))
        except InvalidOperation:
            pass

    sort_map = {
        "featured": ["-featured", "-rating", "-created_at"],
        "price_asc": ["price"],
        "price_desc": ["-price"],
        "rating": ["-rating", "-reviews_count"],
        "popularity": ["-reviews_count", "-rating"],
        "newest": ["-created_at"],
    }
    qs = qs.order_by(*sort_map.get(sort, ["-featured", "-created_at"]))

    if request.query_params.get("paginate") == "true":
        try:
            page = max(1, int(request.query_params.get("page", 1)))
            page_size = max(1, min(48, int(request.query_params.get("page_size", 12))))
        except ValueError:
            page, page_size = 1, 12
        total = qs.count()
        start = (page - 1) * page_size
        slice_qs = qs[start : start + page_size]
        return Response({
            "results": ProductSerializer(slice_qs, many=True, context={"request": request}).data,
            "count": total,
            "page": page,
            "page_size": page_size,
            "total_pages": max(1, (total + page_size - 1) // page_size),
        })

    return Response(ProductSerializer(qs, many=True, context={"request": request}).data)


@api_view(["GET"])
@permission_classes([AllowAny])
def product_detail(request, pk):
    try:
        product = Product.objects.select_related("category").get(pk=pk, is_active=True)
    except Product.DoesNotExist:
        return Response({"error": "Product not found."}, status=status.HTTP_404_NOT_FOUND)
    related = Product.objects.filter(is_active=True, category=product.category).exclude(pk=product.pk)[:4]
    return Response({
        "product": ProductSerializer(product, context={"request": request}).data,
        "related": ProductSerializer(related, many=True, context={"request": request}).data,
    })


@api_view(["GET"])
@permission_classes([AllowAny])
def restaurant_list(request):
    qs = Restaurant.objects.prefetch_related("menu_items")
    search = request.query_params.get("search", "").strip()
    cuisine = request.query_params.get("cuisine", "").strip()
    city = request.query_params.get("city", "").strip()
    if search:
        qs = qs.filter(
            Q(name__icontains=search)
            | Q(cuisine__icontains=search)
            | Q(tagline__icontains=search)
            | Q(address__icontains=search)
        )
    if cuisine and cuisine.lower() != "all":
        qs = qs.filter(cuisine__icontains=cuisine)
    if city and city.lower() not in ("all", "all cities"):
        qs = qs.filter(address__icontains=city)
    data = RestaurantListSerializer(qs, many=True, context={"request": request}).data
    user_city = request.query_params.get("user_city", "").strip()
    user_lat = request.query_params.get("user_lat")
    if user_city or user_lat:
        data = sorted(
            data,
            key=lambda r: (
                0 if r.get("delivery_info", {}).get("is_local") else 1,
                r.get("delivery_info", {}).get("distance_km", 9999),
                -float(r.get("rating", 0)),
            ),
        )
    return Response(data)


@api_view(["GET"])
@permission_classes([AllowAny])
def restaurant_detail(request, pk):
    try:
        restaurant = Restaurant.objects.prefetch_related("menu_items").get(pk=pk)
    except Restaurant.DoesNotExist:
        return Response({"error": "Restaurant not found."}, status=status.HTTP_404_NOT_FOUND)
    data = RestaurantSerializer(restaurant, context={"request": request}).data
    veg_only = request.query_params.get("veg") == "true"
    search = request.query_params.get("search", "").strip().lower()
    items = [m for m in data["menu_items"] if m["is_available"]]
    if veg_only:
        items = [m for m in items if m["is_veg"]]
    if search:
        items = [m for m in items if search in m["name"].lower() or search in m["description"].lower()]
    data["menu_items"] = items
    return Response(data)


@api_view(["GET"])
@permission_classes([AllowAny])
def menu_item_list(request):
    qs = MenuItem.objects.filter(is_available=True).select_related("restaurant")
    search = request.query_params.get("search", "").strip()
    veg = request.query_params.get("veg")
    restaurant_id = request.query_params.get("restaurant")
    if search:
        qs = qs.filter(Q(name__icontains=search) | Q(description__icontains=search) | Q(restaurant__name__icontains=search))
    if veg == "true":
        qs = qs.filter(is_veg=True)
    if restaurant_id and restaurant_id.isdigit():
        qs = qs.filter(restaurant_id=int(restaurant_id))
    return Response(MenuItemSerializer(qs, many=True, context={"request": request}).data)


@api_view(["GET", "POST", "DELETE"])
@permission_classes([IsAuthenticated])
def cart_view(request):
    if request.method == "GET":
        return Response(_cart_payload(request.user, request))
    if request.method == "DELETE":
        CartItem.objects.filter(user=request.user).delete()
        return Response(_cart_payload(request.user, request))

    item_type = str(request.data.get("item_type", "")).strip()
    item_id = request.data.get("item_id")
    try:
        quantity = max(1, min(50, int(request.data.get("quantity", 1))))
        item_id = int(item_id)
    except (TypeError, ValueError):
        return Response({"error": "Invalid item or quantity."}, status=status.HTTP_400_BAD_REQUEST)

    if item_type == "product":
        product = Product.objects.filter(pk=item_id, is_active=True).first()
        if not product:
            return Response({"error": "Product is no longer available."}, status=status.HTTP_404_NOT_FOUND)
        if product.stock < 1:
            return Response({"error": "This product is currently out of stock."}, status=status.HTTP_400_BAD_REQUEST)
        ci, created = CartItem.objects.get_or_create(
            user=request.user, item_type="product", product=product, defaults={"quantity": min(quantity, product.stock)}
        )
        if not created:
            ci.quantity = min(product.stock, ci.quantity + quantity)
            ci.save()
    elif item_type == "dish":
        dish = MenuItem.objects.select_related("restaurant").filter(pk=item_id, is_available=True).first()
        if not dish:
            return Response({"error": "Dish is no longer available."}, status=status.HTTP_404_NOT_FOUND)
        if not dish.restaurant.is_open:
            return Response({"error": f"{dish.restaurant.name} is currently closed."}, status=status.HTTP_400_BAD_REQUEST)
        ci, created = CartItem.objects.get_or_create(
            user=request.user, item_type="dish", menu_item=dish, defaults={"quantity": quantity}
        )
        if not created:
            ci.quantity = min(30, ci.quantity + quantity)
            ci.save()
    else:
        return Response({"error": "item_type must be 'product' or 'dish'."}, status=status.HTTP_400_BAD_REQUEST)

    return Response(_cart_payload(request.user, request))


@api_view(["PATCH", "DELETE"])
@permission_classes([IsAuthenticated])
def cart_item_detail(request, pk):
    ci = CartItem.objects.filter(pk=pk, user=request.user).first()
    if not ci:
        return Response({"error": "Cart item not found."}, status=status.HTTP_404_NOT_FOUND)
    if request.method == "DELETE":
        ci.delete()
        return Response(_cart_payload(request.user, request))
    try:
        qty = int(request.data.get("quantity", 0))
    except (TypeError, ValueError):
        return Response({"error": "Invalid quantity."}, status=status.HTTP_400_BAD_REQUEST)
    if qty <= 0:
        ci.delete()
    else:
        max_qty = ci.product.stock if (ci.item_type == "product" and ci.product) else 30
        ci.quantity = min(max_qty, qty)
        ci.save()
    return Response(_cart_payload(request.user, request))


@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def orders_view(request):
    if request.method == "GET":
        qs = Order.objects.filter(user=request.user).select_related("restaurant").prefetch_related("items")
        return Response(OrderSerializer(qs, many=True).data)

    # Check idempotency key to prevent duplicate orders
    idem_key = str(request.data.get("idempotency_key", "")).strip()[:80]
    if idem_key:
        existing = Order.objects.filter(user=request.user, idempotency_key=idem_key).select_related("restaurant").prefetch_related("items")
        if existing.exists():
            data = OrderSerializer(existing, many=True).data
            return Response({"orders": data, **data[0]}, status=status.HTTP_200_OK)

    full_name = str(request.data.get("full_name", "")).strip() or request.user.get_full_name() or request.user.username
    phone = str(request.data.get("phone", "")).strip()
    address = str(request.data.get("address", "")).strip()
    city = str(request.data.get("city", "")).strip()
    pincode = str(request.data.get("pincode", "")).strip()
    notes = str(request.data.get("notes", "")).strip()[:500]
    payment_method = str(request.data.get("payment_method", "Cash on Delivery")).strip()
    if payment_method not in ("Cash on Delivery", "Pay Later", "Pay at Pickup"):
        payment_method = "Cash on Delivery"

    if not phone or not address or not city or not pincode:
        return Response({"error": "Please fill in phone, delivery address, city, and pincode."}, status=status.HTTP_400_BAD_REQUEST)

    cart_qs = list(CartItem.objects.filter(user=request.user).select_related("product__category", "menu_item__restaurant"))
    if not cart_qs:
        return Response({"error": "Your cart is empty."}, status=status.HTTP_400_BAD_REQUEST)

    product_items = [ci for ci in cart_qs if ci.item_type == "product" and ci.product]
    dish_groups = {}
    for ci in cart_qs:
        if ci.item_type == "dish" and ci.menu_item:
            if not ci.menu_item.is_available or not ci.menu_item.restaurant.is_open:
                return Response(
                    {"error": f"{ci.menu_item.name} from {ci.menu_item.restaurant.name} is currently unavailable."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            dish_groups.setdefault(ci.menu_item.restaurant_id, []).append(ci)

    # Validate product stock before creating orders
    for ci in product_items:
        if not ci.product.is_active or ci.product.stock < ci.quantity:
            return Response(
                {"error": f"{ci.product.name} only has {ci.product.stock} left in stock."},
                status=status.HTTP_400_BAD_REQUEST,
            )

    created_orders = []
    with transaction.atomic():
        # 1. Create ONE product order if products exist
        if product_items:
            p_order = Order.objects.create(
                user=request.user,
                order_type="product",
                restaurant=None,
                idempotency_key=idem_key or None,
                full_name=full_name,
                phone=phone,
                address=address,
                city=city,
                pincode=pincode,
                notes=notes,
                payment_method=payment_method,
                payment_status="Pending",
                status="Pending",
            )
            subtotal = Decimal("0.00")
            for ci in product_items:
                unit_price = ci.product.price
                OrderItem.objects.create(
                    order=p_order,
                    item_type="product",
                    product=ci.product,
                    name=ci.product.name,
                    subtitle=ci.product.brand or (ci.product.category.name if ci.product.category else "Product"),
                    image_url=resolve_image(ci.product),
                    unit_price=unit_price,
                    quantity=ci.quantity,
                )
                ci.product.stock = max(0, ci.product.stock - ci.quantity)
                ci.product.save(update_fields=["stock"])
                subtotal += unit_price * ci.quantity
            fee = estimate_product_delivery(
                city,
                subtotal,
                user_lat=request.data.get("user_lat"),
                user_lng=request.data.get("user_lng"),
            )["delivery_fee"]
            p_order.subtotal = subtotal
            p_order.delivery_fee = fee
            p_order.total = subtotal + fee
            p_order.save()
            created_orders.append(p_order)

        # 2. Create SEPARATE restaurant order per restaurant
        for rest_id, items in dish_groups.items():
            rest = items[0].menu_item.restaurant
            f_order = Order.objects.create(
                user=request.user,
                order_type="restaurant",
                restaurant=rest,
                idempotency_key=idem_key or None,
                full_name=full_name,
                phone=phone,
                address=address,
                city=city,
                pincode=pincode,
                notes=notes,
                payment_method=payment_method,
                payment_status="Pending",
                status="Pending",
            )
            subtotal = Decimal("0.00")
            for ci in items:
                unit_price = ci.menu_item.price
                OrderItem.objects.create(
                    order=f_order,
                    item_type="dish",
                    menu_item=ci.menu_item,
                    name=ci.menu_item.name,
                    subtitle=rest.name,
                    image_url=resolve_image(ci.menu_item),
                    unit_price=unit_price,
                    quantity=ci.quantity,
                )
                subtotal += unit_price * ci.quantity
            fee = estimate_restaurant_delivery(
                rest.address,
                city,
                subtotal,
                user_lat=request.data.get("user_lat"),
                user_lng=request.data.get("user_lng"),
            )["delivery_fee"]
            f_order.subtotal = subtotal
            f_order.delivery_fee = fee
            f_order.total = subtotal + fee
            f_order.save()
            created_orders.append(f_order)

        profile, _ = UserProfile.objects.get_or_create(user=request.user)
        profile.phone = phone
        profile.default_address = address
        profile.city = city
        profile.pincode = pincode
        profile.save()

        CartItem.objects.filter(user=request.user).delete()

    refreshed = Order.objects.filter(pk__in=[o.pk for o in created_orders]).select_related("restaurant").prefetch_related("items")
    serialized = OrderSerializer(refreshed, many=True).data
    return Response({"orders": serialized, **serialized[0]}, status=status.HTTP_201_CREATED)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def cancel_order(request, pk):
    order = Order.objects.filter(pk=pk, user=request.user).first()
    if not order:
        return Response({"error": "Order not found."}, status=status.HTTP_404_NOT_FOUND)
    if order.status not in ("Pending", "Placed", "Confirmed"):
        return Response({"error": "This order can no longer be cancelled."}, status=status.HTTP_400_BAD_REQUEST)
    order.status = "Cancelled"
    order.payment_status = "Cancelled"
    order.save(update_fields=["status", "payment_status", "updated_at"])
    return Response(OrderSerializer(order).data)


@api_view(["POST"])
@permission_classes([AllowAny])
def newsletter_view(request):
    email = str(request.data.get("email", "")).strip().lower()
    if not email or "@" not in email:
        return Response({"error": "Please enter a valid email address."}, status=status.HTTP_400_BAD_REQUEST)
    obj, created = NewsletterSubscription.objects.get_or_create(email=email)
    return Response({
        "message": "Subscribed to SHOPNEST updates!" if created else "You are already subscribed.",
        "email": obj.email,
    }, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)


@api_view(["POST"])
@permission_classes([AllowAny])
def contact_view(request):
    serializer = ContactMessageSerializer(data=request.data)
    if not serializer.is_valid():
        return Response({"error": "Please complete all contact fields properly."}, status=status.HTTP_400_BAD_REQUEST)
    serializer.save()
    return Response({"message": "Message received! Our team will respond soon."}, status=status.HTTP_201_CREATED)


# ===================== RESTAURANT MANAGER PORTAL APIs =====================

@api_view(["GET", "PATCH"])
@permission_classes([IsManagerOrAdmin])
@parser_classes([MultiPartParser, FormParser, JSONParser])
def manager_restaurant_view(request):
    profile, _ = UserProfile.objects.get_or_create(user=request.user)
    rest = profile.managed_restaurant
    if not rest:
        if get_user_role(request.user) == "admin":
            rest = Restaurant.objects.first()
        else:
            return Response({"error": "No restaurant is assigned to your manager account yet."}, status=status.HTTP_404_NOT_FOUND)
    if request.method == "PATCH":
        serializer = RestaurantListSerializer(rest, data=request.data, partial=True, context={"request": request})
        if not serializer.is_valid():
            return Response({"error": str(next(iter(serializer.errors.values()))[0])}, status=status.HTTP_400_BAD_REQUEST)
        serializer.save()
        return Response(serializer.data)
    return Response(RestaurantListSerializer(rest, context={"request": request}).data)


@api_view(["GET", "POST"])
@permission_classes([IsManagerOrAdmin])
@parser_classes([MultiPartParser, FormParser, JSONParser])
def manager_menu_list_view(request):
    profile, _ = UserProfile.objects.get_or_create(user=request.user)
    rest = profile.managed_restaurant or (Restaurant.objects.first() if get_user_role(request.user) == "admin" else None)
    if not rest:
        return Response({"error": "No restaurant assigned."}, status=status.HTTP_404_NOT_FOUND)
    if request.method == "GET":
        qs = MenuItem.objects.filter(restaurant=rest).select_related("restaurant")
        return Response(MenuItemSerializer(qs, many=True, context={"request": request}).data)
    data = request.data.copy()
    data["restaurant"] = rest.id
    serializer = MenuItemSerializer(data=data, context={"request": request})
    if not serializer.is_valid():
        return Response({"error": str(next(iter(serializer.errors.values()))[0])}, status=status.HTTP_400_BAD_REQUEST)
    serializer.save()
    return Response(serializer.data, status=status.HTTP_201_CREATED)


@api_view(["PATCH", "DELETE"])
@permission_classes([IsManagerOrAdmin])
@parser_classes([MultiPartParser, FormParser, JSONParser])
def manager_menu_detail_view(request, pk):
    profile, _ = UserProfile.objects.get_or_create(user=request.user)
    qs = MenuItem.objects.all() if get_user_role(request.user) == "admin" else MenuItem.objects.filter(restaurant=profile.managed_restaurant)
    item = qs.filter(pk=pk).first()
    if not item:
        return Response({"error": "Menu item not found or access denied."}, status=status.HTTP_404_NOT_FOUND)
    if request.method == "DELETE":
        item.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
    serializer = MenuItemSerializer(item, data=request.data, partial=True, context={"request": request})
    if not serializer.is_valid():
        return Response({"error": str(next(iter(serializer.errors.values()))[0])}, status=status.HTTP_400_BAD_REQUEST)
    serializer.save()
    return Response(serializer.data)


@api_view(["GET"])
@permission_classes([IsManagerOrAdmin])
def manager_orders_view(request):
    profile, _ = UserProfile.objects.get_or_create(user=request.user)
    if get_user_role(request.user) == "admin":
        qs = Order.objects.filter(order_type="restaurant").select_related("restaurant", "user").prefetch_related("items")
    else:
        qs = Order.objects.filter(restaurant=profile.managed_restaurant).select_related("restaurant", "user").prefetch_related("items")
    return Response(OrderSerializer(qs, many=True).data)


@api_view(["PATCH"])
@permission_classes([IsManagerOrAdmin])
def manager_order_status_view(request, pk):
    profile, _ = UserProfile.objects.get_or_create(user=request.user)
    qs = Order.objects.all() if get_user_role(request.user) == "admin" else Order.objects.filter(restaurant=profile.managed_restaurant)
    order = qs.filter(pk=pk).first()
    if not order:
        return Response({"error": "Order not found or access denied."}, status=status.HTTP_404_NOT_FOUND)
    new_status = str(request.data.get("status", "")).strip()
    allowed = ("Pending", "Confirmed", "Preparing", "Out for Delivery", "Delivered", "Cancelled")
    if new_status not in allowed:
        return Response({"error": "Invalid restaurant order status."}, status=status.HTTP_400_BAD_REQUEST)
    order.status = new_status
    if new_status == "Delivered":
        order.payment_status = "Paid on Delivery"
    elif new_status == "Cancelled":
        order.payment_status = "Cancelled"
    order.save(update_fields=["status", "payment_status", "updated_at"])
    return Response(OrderSerializer(order).data)


# ===================== CUSTOM ADMIN PANEL APIs =====================

@api_view(["GET"])
@permission_classes([IsAdminUserRole])
def admin_stats(request):
    total_revenue = Order.objects.exclude(status="Cancelled").aggregate(total=Sum("total"))["total"] or Decimal("0.00")
    active_orders = Order.objects.exclude(status__in=["Delivered", "Cancelled"]).count()
    recent_orders = Order.objects.select_related("user", "restaurant").prefetch_related("items")[:6]
    recent_users = User.objects.select_related("profile").order_by("-date_joined")[:5]
    low_stock = Product.objects.filter(stock__lte=15, is_active=True).order_by("stock")[:6]
    status_rows = list(Order.objects.values("status").annotate(count=Count("id")).order_by("-count"))
    return Response({
        "revenue": total_revenue,
        "orders_total": Order.objects.count(),
        "orders_active": active_orders,
        "products_total": Product.objects.count(),
        "restaurants_total": Restaurant.objects.count(),
        "menu_items_total": MenuItem.objects.count(),
        "categories_total": Category.objects.count(),
        "users_total": User.objects.count(),
        "subscribers_total": NewsletterSubscription.objects.count(),
        "messages_total": ContactMessage.objects.count(),
        "status_summary": status_rows,
        "low_stock_products": ProductSerializer(low_stock, many=True, context={"request": request}).data,
        "recent_orders": OrderSerializer(recent_orders, many=True).data,
        "recent_registrations": UserSerializer(recent_users, many=True).data,
    })


class AdminCategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.annotate(product_count=Count("products")).order_by("category_type", "name")
    serializer_class = CategorySerializer
    permission_classes = [IsAdminUserRole]


class AdminProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.select_related("category").order_by("-created_at")
    serializer_class = ProductSerializer
    permission_classes = [IsAdminUserRole]
    parser_classes = [MultiPartParser, FormParser, JSONParser]


class AdminRestaurantViewSet(viewsets.ModelViewSet):
    queryset = Restaurant.objects.prefetch_related("menu_items").order_by("name")
    serializer_class = RestaurantListSerializer
    permission_classes = [IsAdminUserRole]
    parser_classes = [MultiPartParser, FormParser, JSONParser]


class AdminMenuItemViewSet(viewsets.ModelViewSet):
    queryset = MenuItem.objects.select_related("restaurant").order_by("restaurant__name", "section", "name")
    serializer_class = MenuItemSerializer
    permission_classes = [IsAdminUserRole]
    parser_classes = [MultiPartParser, FormParser, JSONParser]


class AdminOrderViewSet(viewsets.ModelViewSet):
    queryset = Order.objects.select_related("user", "restaurant").prefetch_related("items").order_by("-created_at")
    serializer_class = OrderSerializer
    permission_classes = [IsAdminUserRole]
    http_method_names = ["get", "patch", "delete", "head", "options"]

    def partial_update(self, request, *args, **kwargs):
        instance = self.get_object()
        new_status = request.data.get("status")
        if new_status == "Delivered":
            instance.payment_status = "Paid on Delivery"
            instance.save(update_fields=["payment_status"])
        elif new_status == "Cancelled":
            instance.payment_status = "Cancelled"
            instance.save(update_fields=["payment_status"])
        return super().partial_update(request, *args, **kwargs)


@api_view(["GET"])
@permission_classes([IsAdminUserRole])
def admin_users(request):
    users = User.objects.select_related("profile__managed_restaurant").order_by("-date_joined")
    search = request.query_params.get("search", "").strip()
    if search:
        users = users.filter(Q(username__icontains=search) | Q(email__icontains=search) | Q(first_name__icontains=search))
    return Response(UserSerializer(users, many=True).data)


@api_view(["PATCH"])
@permission_classes([IsAdminUserRole])
def admin_user_update(request, pk):
    u = User.objects.filter(pk=pk).first()
    if not u:
        return Response({"error": "User not found."}, status=status.HTTP_404_NOT_FOUND)
    profile, _ = UserProfile.objects.get_or_create(user=u)
    if "is_active" in request.data and u.pk != request.user.pk:
        u.is_active = bool(request.data["is_active"])
        u.save(update_fields=["is_active"])
    if "role" in request.data and request.data["role"] in ("customer", "restaurant_manager", "admin"):
        role = request.data["role"]
        profile.role = role
        if role == "admin":
            u.is_staff = True
            u.save(update_fields=["is_staff"])
        elif u.pk != request.user.pk and not u.is_superuser:
            u.is_staff = False
            u.save(update_fields=["is_staff"])
    if "managed_restaurant" in request.data:
        rid = request.data["managed_restaurant"]
        profile.managed_restaurant_id = int(rid) if rid else None
    profile.save()
    return Response(UserSerializer(u).data)


@api_view(["GET"])
@permission_classes([IsAdminUserRole])
def admin_messages(request):
    msgs = ContactMessage.objects.all()[:50]
    return Response(ContactMessageSerializer(msgs, many=True).data)
