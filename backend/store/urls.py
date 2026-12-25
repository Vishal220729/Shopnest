from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from . import views

router = DefaultRouter()
router.register(r"admin/categories", views.AdminCategoryViewSet, basename="admin-categories")
router.register(r"admin/products", views.AdminProductViewSet, basename="admin-products")
router.register(r"admin/restaurants", views.AdminRestaurantViewSet, basename="admin-restaurants")
router.register(r"admin/menu-items", views.AdminMenuItemViewSet, basename="admin-menu-items")
router.register(r"admin/orders", views.AdminOrderViewSet, basename="admin-orders")

urlpatterns = [
    path("health/", views.health),
    path("auth/register/", views.register_view),
    path("auth/login/", views.login_view),
    path("auth/logout/", views.logout_view),
    path("auth/token/refresh/", TokenRefreshView.as_view()),
    path("auth/me/", views.me_view),
    path("auth/change-password/", views.change_password_view),

    path("addresses/", views.address_list_view),
    path("addresses/<int:pk>/", views.address_detail_view),

    path("home/", views.home_view),
    path("categories/", views.category_list),
    path("products/", views.product_list),
    path("products/<int:pk>/", views.product_detail),
    path("restaurants/", views.restaurant_list),
    path("restaurants/<int:pk>/", views.restaurant_detail),
    path("menu-items/", views.menu_item_list),

    path("cart/", views.cart_view),
    path("cart/<int:pk>/", views.cart_item_detail),
    path("orders/", views.orders_view),
    path("orders/<int:pk>/cancel/", views.cancel_order),

    path("newsletter/", views.newsletter_view),
    path("contact/", views.contact_view),

    path("manager/restaurant/", views.manager_restaurant_view),
    path("manager/menu-items/", views.manager_menu_list_view),
    path("manager/menu-items/<int:pk>/", views.manager_menu_detail_view),
    path("manager/orders/", views.manager_orders_view),
    path("manager/orders/<int:pk>/status/", views.manager_order_status_view),

    path("admin/stats/", views.admin_stats),
    path("admin/users/", views.admin_users),
    path("admin/users/<int:pk>/", views.admin_user_update),
    path("admin/messages/", views.admin_messages),
    path("", include(router.urls)),
]
