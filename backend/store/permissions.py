from rest_framework import permissions


def get_user_role(user):
    if not user or not user.is_authenticated:
        return None
    if user.is_superuser or user.is_staff:
        return "admin"
    profile = getattr(user, "profile", None)
    if profile:
        return profile.role
    return "customer"


class IsAdminUserRole(permissions.BasePermission):
    def has_permission(self, request, view):
        return get_user_role(request.user) == "admin"


class IsManagerOrAdmin(permissions.BasePermission):
    def has_permission(self, request, view):
        role = get_user_role(request.user)
        return role in ("admin", "restaurant_manager")
