from django.conf import settings
from django.db import models
from django.utils.text import slugify


class Restaurant(models.Model):
    name = models.CharField(max_length=120)
    slug = models.SlugField(max_length=140, unique=True, blank=True)
    cuisine = models.CharField(max_length=120)
    tagline = models.CharField(max_length=180, blank=True)
    description = models.TextField(blank=True)
    address = models.CharField(max_length=250, blank=True)
    opening_hours = models.CharField(max_length=100, default="8:00 AM – 10:30 PM")
    delivery_time = models.CharField(max_length=40, default="25–35 mins")
    min_order = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    rating = models.DecimalField(max_digits=3, decimal_places=1, default=4.6)
    reviews_count = models.PositiveIntegerField(default=120)
    image = models.ImageField(upload_to="restaurants/", blank=True, null=True)
    image_url = models.CharField(max_length=500, blank=True)
    banner_url = models.CharField(max_length=500, blank=True)
    is_open = models.BooleanField(default=True)
    featured = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-featured", "name"]

    def save(self, *args, **kwargs):
        if not self.slug:
            base = slugify(self.name) or "restaurant"
            slug = base
            idx = 1
            while Restaurant.objects.filter(slug=slug).exclude(pk=self.pk).exists():
                idx += 1
                slug = f"{base}-{idx}"
            self.slug = slug
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class UserProfile(models.Model):
    ROLE_CHOICES = [
        ("customer", "Customer"),
        ("admin", "Administrator"),
        ("restaurant_manager", "Restaurant Manager"),
    ]
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="profile")
    role = models.CharField(max_length=24, choices=ROLE_CHOICES, default="customer")
    managed_restaurant = models.ForeignKey(
        Restaurant, on_delete=models.SET_NULL, null=True, blank=True, related_name="managers"
    )
    phone = models.CharField(max_length=20, blank=True)
    default_address = models.CharField(max_length=300, blank=True)
    city = models.CharField(max_length=80, blank=True)
    pincode = models.CharField(max_length=12, blank=True)

    def __str__(self):
        return f"Profile({self.user.username} - {self.role})"


class Address(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="addresses")
    label = models.CharField(max_length=40, default="Home")
    full_name = models.CharField(max_length=120)
    phone = models.CharField(max_length=20)
    address_line = models.CharField(max_length=300)
    city = models.CharField(max_length=80)
    pincode = models.CharField(max_length=12)
    is_default = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name_plural = "Addresses"
        ordering = ["-is_default", "-created_at"]

    def __str__(self):
        return f"{self.label} — {self.city}"


class Category(models.Model):
    TYPE_CHOICES = [
        ("product", "Product"),
        ("food", "Restaurant / Food"),
    ]
    name = models.CharField(max_length=80)
    slug = models.SlugField(max_length=100, unique=True, blank=True)
    category_type = models.CharField(max_length=16, choices=TYPE_CHOICES, default="product")
    description = models.CharField(max_length=200, blank=True)
    image_url = models.CharField(max_length=500, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name_plural = "Categories"
        ordering = ["name"]

    def save(self, *args, **kwargs):
        if not self.slug:
            base = slugify(self.name) or "category"
            slug = base
            idx = 1
            while Category.objects.filter(slug=slug).exclude(pk=self.pk).exists():
                idx += 1
                slug = f"{base}-{idx}"
            self.slug = slug
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class Product(models.Model):
    name = models.CharField(max_length=140)
    slug = models.SlugField(max_length=160, unique=True, blank=True)
    category = models.ForeignKey(Category, on_delete=models.SET_NULL, null=True, blank=True, related_name="products")
    brand = models.CharField(max_length=80, blank=True)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    original_price = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    description = models.TextField(blank=True)
    specs = models.JSONField(default=dict, blank=True)
    image = models.ImageField(upload_to="products/", blank=True, null=True)
    image_url = models.CharField(max_length=500, blank=True)
    rating = models.DecimalField(max_digits=3, decimal_places=1, default=4.5)
    reviews_count = models.PositiveIntegerField(default=0)
    stock = models.PositiveIntegerField(default=25)
    featured = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-featured", "-created_at"]

    def save(self, *args, **kwargs):
        if not self.slug:
            base = slugify(self.name) or "product"
            slug = base
            idx = 1
            while Product.objects.filter(slug=slug).exclude(pk=self.pk).exists():
                idx += 1
                slug = f"{base}-{idx}"
            self.slug = slug
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class MenuItem(models.Model):
    restaurant = models.ForeignKey(Restaurant, on_delete=models.CASCADE, related_name="menu_items")
    name = models.CharField(max_length=120)
    section = models.CharField(max_length=60, default="Signature Mains")
    price = models.DecimalField(max_digits=10, decimal_places=2)
    original_price = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    description = models.TextField(blank=True)
    is_veg = models.BooleanField(default=True)
    is_bestseller = models.BooleanField(default=False)
    prep_time = models.CharField(max_length=30, default="15–20 min")
    rating = models.DecimalField(max_digits=3, decimal_places=1, default=4.5)
    image = models.ImageField(upload_to="dishes/", blank=True, null=True)
    image_url = models.CharField(max_length=500, blank=True)
    is_available = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-is_bestseller", "section", "name"]

    def __str__(self):
        return f"{self.name} — {self.restaurant.name}"


class CartItem(models.Model):
    TYPE_CHOICES = [
        ("product", "Product"),
        ("dish", "Menu Item"),
    ]
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="cart_items")
    item_type = models.CharField(max_length=16, choices=TYPE_CHOICES)
    product = models.ForeignKey(Product, on_delete=models.CASCADE, null=True, blank=True)
    menu_item = models.ForeignKey(MenuItem, on_delete=models.CASCADE, null=True, blank=True)
    quantity = models.PositiveIntegerField(default=1)
    added_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["added_at"]

    def __str__(self):
        target = self.product.name if self.product else (self.menu_item.name if self.menu_item else "Unknown")
        return f"{self.user.username}: {target} x{self.quantity}"


class Order(models.Model):
    ORDER_TYPE_CHOICES = [
        ("product", "Product Order"),
        ("restaurant", "Restaurant Order"),
    ]
    STATUS_CHOICES = [
        ("Pending", "Pending"),
        ("Placed", "Placed"),
        ("Confirmed", "Confirmed"),
        ("Processing", "Processing"),
        ("Preparing", "Preparing"),
        ("Shipped", "Shipped"),
        ("Out for Delivery", "Out for Delivery"),
        ("Delivered", "Delivered"),
        ("Cancelled", "Cancelled"),
    ]
    PAYMENT_STATUS_CHOICES = [
        ("Pending", "Pending (Pay on Delivery)"),
        ("Paid on Delivery", "Paid on Delivery"),
        ("Cancelled", "Cancelled"),
    ]
    order_number = models.CharField(max_length=32, unique=True, blank=True)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="orders")
    order_type = models.CharField(max_length=16, choices=ORDER_TYPE_CHOICES, default="product")
    restaurant = models.ForeignKey(
        Restaurant, on_delete=models.SET_NULL, null=True, blank=True, related_name="orders"
    )
    idempotency_key = models.CharField(max_length=80, blank=True, null=True, db_index=True)
    full_name = models.CharField(max_length=120)
    phone = models.CharField(max_length=25)
    address = models.CharField(max_length=300)
    city = models.CharField(max_length=80)
    pincode = models.CharField(max_length=12)
    notes = models.TextField(blank=True)
    payment_method = models.CharField(max_length=40, default="Cash on Delivery")
    payment_status = models.CharField(max_length=24, choices=PAYMENT_STATUS_CHOICES, default="Pending")
    subtotal = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    delivery_fee = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    total = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    status = models.CharField(max_length=24, choices=STATUS_CHOICES, default="Pending")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        if not self.order_number:
            prefix = "SN-F" if self.order_type == "restaurant" else "SN-P"
            self.order_number = f"{prefix}-{self.created_at.year}-{1000 + self.id}"
            Order.objects.filter(pk=self.pk).update(order_number=self.order_number)

    def __str__(self):
        return self.order_number or f"Order #{self.id}"


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="items")
    item_type = models.CharField(max_length=16, default="product")
    product = models.ForeignKey(Product, on_delete=models.SET_NULL, null=True, blank=True)
    menu_item = models.ForeignKey(MenuItem, on_delete=models.SET_NULL, null=True, blank=True)
    name = models.CharField(max_length=140)
    subtitle = models.CharField(max_length=140, blank=True)
    image_url = models.CharField(max_length=500, blank=True)
    unit_price = models.DecimalField(max_digits=10, decimal_places=2)
    quantity = models.PositiveIntegerField(default=1)

    @property
    def line_total(self):
        return self.unit_price * self.quantity

    def __str__(self):
        return f"{self.name} x{self.quantity}"


class NewsletterSubscription(models.Model):
    email = models.EmailField(unique=True)
    subscribed_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.email


class ContactMessage(models.Model):
    name = models.CharField(max_length=120)
    email = models.EmailField()
    subject = models.CharField(max_length=160)
    message = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.subject} — {self.name}"
