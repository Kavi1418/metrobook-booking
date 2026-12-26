"""Root URL configuration for ReserveHub."""

from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path


def health_check(request):
    return JsonResponse({"status": "ok", "service": "ReserveHub API"})


urlpatterns = [
    path("", health_check, name="root-health"),
    path("api/health/", health_check, name="api-health"),
    path("django-admin/", admin.site.urls),
    path("api/auth/", include("accounts.urls")),
    path("api/", include("services.urls")),
    path("api/", include("bookings.urls")),
]
