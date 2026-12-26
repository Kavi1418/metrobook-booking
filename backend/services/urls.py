"""URL routes for categories and services."""

from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import CategoryListView, ServiceViewSet

router = DefaultRouter()
router.register(r"services", ServiceViewSet, basename="service")

urlpatterns = [
    path("categories/", CategoryListView.as_view(), name="category-list"),
    path("", include(router.urls)),
]
