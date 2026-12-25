from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.shortcuts import redirect
from django.urls import include, path

admin.site.site_header = "SHOPNEST Administration"
admin.site.site_title = "SHOPNEST Admin"
admin.site.index_title = "Manage Products, Restaurants, Food Menus, Users & Orders"
admin.site.site_url = "http://localhost:5173"

urlpatterns = [
    path("", lambda request: redirect("http://localhost:5173")),
    path("admin/", lambda request: redirect("http://localhost:5173/admin")),
    path("admin", lambda request: redirect("http://localhost:5173/admin")),
    path("django-admin/", admin.site.urls),
    path("api/", include("store.urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
