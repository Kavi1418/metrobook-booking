"""URL routes for bookings, service availability, and admin stats."""

from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import AdminDashboardStatsView, BookingViewSet, ServiceAvailabilityView

router = DefaultRouter()
router.register(r"bookings", BookingViewSet, basename="booking")

urlpatterns = [
    path(
        "services/<int:service_id>/availability/",
        ServiceAvailabilityView.as_view(),
        name="service-availability",
    ),
    path("admin/stats/", AdminDashboardStatsView.as_view(), name="admin-stats"),
    path("", include(router.urls)),
]
