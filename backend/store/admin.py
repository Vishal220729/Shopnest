from django.contrib import admin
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


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ["name", "slug", "category_type", "created_at"]
    list_filter = ["category_type"]
    search_fields = ["name"]


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ["name", "brand", "category", "price", "stock", "featured", "is_active"]
    list_editable = ["price", "stock", "featured", "is_active"]
    list_filter = ["category", "featured", "is_active"]
    search_fields = ["name", "brand"]


class MenuItemInline(admin.TabularInline):
    model = MenuItem
    extra = 1


@admin.register(Restaurant)
class RestaurantAdmin(admin.ModelAdmin):
    list_display = ["name", "cuisine", "rating", "opening_hours", "delivery_time", "is_open", "featured"]
    list_editable = ["is_open", "featured"]
    search_fields = ["name", "cuisine", "address"]
    inlines = [MenuItemInline]


@admin.register(MenuItem)
class MenuItemAdmin(admin.ModelAdmin):
    list_display = ["name", "restaurant", "section", "price", "is_veg", "is_bestseller", "is_available"]
    list_editable = ["price", "is_available", "is_bestseller"]
    list_filter = ["restaurant", "is_veg", "is_available"]
    search_fields = ["name", "restaurant__name"]


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ["name", "subtitle", "unit_price", "quantity"]


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ["order_number", "order_type", "restaurant", "user", "full_name", "total", "payment_method", "payment_status", "status", "created_at"]
    list_editable = ["status", "payment_status"]
    list_filter = ["order_type", "status", "payment_method", "payment_status"]
    search_fields = ["order_number", "full_name", "phone", "user__username"]
    inlines = [OrderItemInline]


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ["user", "role", "managed_restaurant", "phone", "city"]
    list_filter = ["role"]


admin.site.register(Address)
admin.site.register(CartItem)
admin.site.register(NewsletterSubscription)
admin.site.register(ContactMessage)
