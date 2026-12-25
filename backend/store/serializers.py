from decimal import Decimal
from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers
from .delivery import estimate_restaurant_delivery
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

ALLOWED_IMAGE_EXTS = (".jpg", ".jpeg", ".png", ".webp")
MAX_IMAGE_SIZE = 5 * 1024 * 1024  # 5 MB


def validate_uploaded_image(file_obj):
    if not file_obj:
        return file_obj
    name = (file_obj.name or "").lower()
    if not any(name.endswith(ext) for ext in ALLOWED_IMAGE_EXTS):
        raise serializers.ValidationError("Only JPG, PNG, and WEBP image files are allowed.")
    if file_obj.size > MAX_IMAGE_SIZE:
        raise serializers.ValidationError("Image file size must be 5 MB or smaller.")
    return file_obj


def resolve_image(obj, request=None):
    if hasattr(obj, "image") and obj.image:
        url = obj.image.url
        return request.build_absolute_uri(url) if request else url
    return getattr(obj, "image_url", "") or ""


class UserSerializer(serializers.ModelSerializer):
    phone = serializers.CharField(source="profile.phone", required=False, allow_blank=True)
    default_address = serializers.CharField(source="profile.default_address", required=False, allow_blank=True)
    city = serializers.CharField(source="profile.city", required=False, allow_blank=True)
    pincode = serializers.CharField(source="profile.pincode", required=False, allow_blank=True)
    role = serializers.SerializerMethodField()
    managed_restaurant_id = serializers.SerializerMethodField()
    managed_restaurant_name = serializers.SerializerMethodField()
    is_admin = serializers.SerializerMethodField()
    full_name = serializers.SerializerMethodField()
    orders_count = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            "id", "username", "email", "first_name", "last_name", "full_name",
            "is_active", "is_staff", "is_superuser", "is_admin", "role",
            "managed_restaurant_id", "managed_restaurant_name", "orders_count",
            "date_joined", "phone", "default_address", "city", "pincode",
        ]
        read_only_fields = ["id", "is_staff", "is_superuser", "date_joined"]

    def get_role(self, obj):
        if obj.is_superuser or obj.is_staff:
            return "admin"
        profile = getattr(obj, "profile", None)
        return profile.role if profile else "customer"

    def get_managed_restaurant_id(self, obj):
        profile = getattr(obj, "profile", None)
        return profile.managed_restaurant_id if profile else None

    def get_managed_restaurant_name(self, obj):
        profile = getattr(obj, "profile", None)
        if profile and profile.managed_restaurant:
            return profile.managed_restaurant.name
        return None

    def get_is_admin(self, obj):
        return bool(obj.is_staff or obj.is_superuser or self.get_role(obj) == "admin")

    def get_full_name(self, obj):
        name = f"{obj.first_name} {obj.last_name}".strip()
        return name or obj.username

    def get_orders_count(self, obj):
        return obj.orders.count()


class RegisterSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=150, required=False, allow_blank=True)
    full_name = serializers.CharField(max_length=160, required=False, allow_blank=True)
    first_name = serializers.CharField(max_length=80, required=False, allow_blank=True, default="")
    last_name = serializers.CharField(max_length=80, required=False, allow_blank=True, default="")
    email = serializers.EmailField()
    phone = serializers.CharField(max_length=20, required=False, allow_blank=True, default="")
    password = serializers.CharField(write_only=True)
    confirm_password = serializers.CharField(write_only=True, required=False, allow_blank=True)

    def validate_email(self, value):
        v = value.strip().lower()
        if User.objects.filter(email__iexact=v).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return v

    def validate(self, attrs):
        pw = attrs.get("password", "")
        cpw = attrs.get("confirm_password", "")
        if cpw and pw != cpw:
            raise serializers.ValidationError({"confirm_password": "Passwords do not match."})
        try:
            validate_password(pw)
        except DjangoValidationError as e:
            raise serializers.ValidationError({"password": e.messages[0]})

        raw_user = (attrs.get("username") or "").strip()
        if not raw_user:
            base = attrs["email"].split("@")[0].replace(".", "_").replace("+", "_")[:24]
            candidate = base or "user"
            idx = 1
            while User.objects.filter(username__iexact=candidate).exists():
                idx += 1
                candidate = f"{base}{idx}"
            attrs["username"] = candidate
        elif User.objects.filter(username__iexact=raw_user).exists():
            raise serializers.ValidationError({"username": "That username is already taken."})
        return attrs

    def create(self, validated_data):
        full_name = validated_data.get("full_name", "").strip()
        first_name = validated_data.get("first_name", "").strip()
        last_name = validated_data.get("last_name", "").strip()
        if full_name and not first_name:
            parts = full_name.split(" ", 1)
            first_name = parts[0]
            last_name = parts[1] if len(parts) > 1 else ""
        user = User.objects.create_user(
            username=validated_data["username"],
            email=validated_data["email"],
            password=validated_data["password"],
            first_name=first_name,
            last_name=last_name,
        )
        UserProfile.objects.create(
            user=user,
            role="customer",
            phone=validated_data.get("phone", "").strip(),
        )
        return user


class AddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = Address
        fields = ["id", "label", "full_name", "phone", "address_line", "city", "pincode", "is_default", "created_at"]
        read_only_fields = ["id", "created_at"]


class CategorySerializer(serializers.ModelSerializer):
    product_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = Category
        fields = ["id", "name", "slug", "category_type", "description", "image_url", "product_count"]


class ProductSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True, default="")
    display_image = serializers.SerializerMethodField()
    discount_percent = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            "id", "name", "slug", "category", "category_name", "brand",
            "price", "original_price", "discount_percent", "description", "specs",
            "image", "image_url", "display_image", "rating", "reviews_count",
            "stock", "featured", "is_active", "created_at", "updated_at",
        ]
        read_only_fields = ["id", "slug", "created_at", "updated_at"]

    def validate_image(self, value):
        return validate_uploaded_image(value)

    def validate_stock(self, value):
        if value < 0:
            raise serializers.ValidationError("Stock cannot be negative.")
        return value

    def get_display_image(self, obj):
        return resolve_image(obj, self.context.get("request"))

    def get_discount_percent(self, obj):
        if obj.original_price and obj.original_price > obj.price:
            return int(round((Decimal(obj.original_price) - Decimal(obj.price)) / Decimal(obj.original_price) * 100))
        return 0


class MenuItemSerializer(serializers.ModelSerializer):
    restaurant_name = serializers.CharField(source="restaurant.name", read_only=True)
    restaurant_cuisine = serializers.CharField(source="restaurant.cuisine", read_only=True)
    display_image = serializers.SerializerMethodField()

    class Meta:
        model = MenuItem
        fields = [
            "id", "restaurant", "restaurant_name", "restaurant_cuisine", "name", "section",
            "price", "original_price", "description", "is_veg", "is_bestseller",
            "prep_time", "rating", "image", "image_url", "display_image",
            "is_available", "created_at",
        ]
        read_only_fields = ["id", "created_at"]

    def validate_image(self, value):
        return validate_uploaded_image(value)

    def get_display_image(self, obj):
        return resolve_image(obj, self.context.get("request"))


class RestaurantSerializer(serializers.ModelSerializer):
    display_image = serializers.SerializerMethodField()
    menu_count = serializers.SerializerMethodField()
    delivery_info = serializers.SerializerMethodField()
    menu_items = MenuItemSerializer(many=True, read_only=True)

    class Meta:
        model = Restaurant
        fields = [
            "id", "name", "slug", "cuisine", "tagline", "description", "address",
            "opening_hours", "delivery_time", "min_order", "rating", "reviews_count",
            "image", "image_url", "banner_url", "display_image",
            "is_open", "featured", "menu_count", "delivery_info", "menu_items", "created_at",
        ]
        read_only_fields = ["id", "slug", "created_at"]

    def validate_image(self, value):
        return validate_uploaded_image(value)

    def get_display_image(self, obj):
        return resolve_image(obj, self.context.get("request"))

    def get_menu_count(self, obj):
        return obj.menu_items.filter(is_available=True).count()

    def get_delivery_info(self, obj):
        req = self.context.get("request")
        user_city = req.query_params.get("user_city", "") if req else ""
        user_lat = req.query_params.get("user_lat") if req else None
        user_lng = req.query_params.get("user_lng") if req else None
        return estimate_restaurant_delivery(obj.address, user_city, user_lat=user_lat, user_lng=user_lng)


class RestaurantListSerializer(RestaurantSerializer):
    class Meta(RestaurantSerializer.Meta):
        fields = [f for f in RestaurantSerializer.Meta.fields if f != "menu_items"]


class CartItemSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()
    subtitle = serializers.SerializerMethodField()
    unit_price = serializers.SerializerMethodField()
    line_total = serializers.SerializerMethodField()
    display_image = serializers.SerializerMethodField()
    item_id = serializers.SerializerMethodField()
    restaurant_id = serializers.SerializerMethodField()
    restaurant_name = serializers.SerializerMethodField()
    is_veg = serializers.SerializerMethodField()
    max_stock = serializers.SerializerMethodField()
    is_available_now = serializers.SerializerMethodField()

    class Meta:
        model = CartItem
        fields = [
            "id", "item_type", "item_id", "restaurant_id", "restaurant_name",
            "name", "subtitle", "unit_price", "quantity", "line_total",
            "display_image", "is_veg", "max_stock", "is_available_now",
        ]

    def get_item_id(self, obj):
        return obj.product_id if obj.item_type == "product" else obj.menu_item_id

    def get_restaurant_id(self, obj):
        if obj.item_type == "dish" and obj.menu_item:
            return obj.menu_item.restaurant_id
        return None

    def get_restaurant_name(self, obj):
        if obj.item_type == "dish" and obj.menu_item:
            return obj.menu_item.restaurant.name
        return None

    def get_name(self, obj):
        if obj.item_type == "product" and obj.product:
            return obj.product.name
        if obj.item_type == "dish" and obj.menu_item:
            return obj.menu_item.name
        return "Item"

    def get_subtitle(self, obj):
        if obj.item_type == "product" and obj.product:
            return obj.product.brand or (obj.product.category.name if obj.product.category else "Product")
        if obj.item_type == "dish" and obj.menu_item:
            return obj.menu_item.restaurant.name
        return ""

    def get_unit_price(self, obj):
        if obj.item_type == "product" and obj.product:
            return obj.product.price
        if obj.item_type == "dish" and obj.menu_item:
            return obj.menu_item.price
        return Decimal("0.00")

    def get_line_total(self, obj):
        return self.get_unit_price(obj) * obj.quantity

    def get_display_image(self, obj):
        req = self.context.get("request")
        if obj.item_type == "product" and obj.product:
            return resolve_image(obj.product, req)
        if obj.item_type == "dish" and obj.menu_item:
            return resolve_image(obj.menu_item, req)
        return ""

    def get_is_veg(self, obj):
        if obj.item_type == "dish" and obj.menu_item:
            return obj.menu_item.is_veg
        return None

    def get_max_stock(self, obj):
        if obj.item_type == "product" and obj.product:
            return obj.product.stock
        return 30

    def get_is_available_now(self, obj):
        if obj.item_type == "product" and obj.product:
            return bool(obj.product.is_active and obj.product.stock > 0)
        if obj.item_type == "dish" and obj.menu_item:
            return bool(obj.menu_item.is_available and obj.menu_item.restaurant.is_open)
        return False


class OrderItemSerializer(serializers.ModelSerializer):
    line_total = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = OrderItem
        fields = [
            "id", "item_type", "product", "menu_item", "name",
            "subtitle", "image_url", "unit_price", "quantity", "line_total",
        ]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    username = serializers.CharField(source="user.username", read_only=True)
    user_email = serializers.CharField(source="user.email", read_only=True)
    restaurant_name = serializers.CharField(source="restaurant.name", read_only=True, default="")

    class Meta:
        model = Order
        fields = [
            "id", "order_number", "order_type", "restaurant", "restaurant_name",
            "user", "username", "user_email",
            "full_name", "phone", "address", "city", "pincode", "notes",
            "payment_method", "payment_status", "subtotal", "delivery_fee", "total", "status",
            "items", "created_at", "updated_at",
        ]
        read_only_fields = [
            "id", "order_number", "order_type", "restaurant", "user",
            "subtotal", "delivery_fee", "total", "created_at", "updated_at",
        ]


class NewsletterSerializer(serializers.ModelSerializer):
    class Meta:
        model = NewsletterSubscription
        fields = ["id", "email", "subscribed_at"]


class ContactMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = ["id", "name", "email", "subject", "message", "created_at"]
        read_only_fields = ["id", "created_at"]
