"""API views for categories and dynamic services."""

from django.db.models import Count, Q
from rest_framework import generics, permissions, viewsets

from .models import Category, Service
from .serializers import CategorySerializer, ServiceSerializer


class CategoryListView(generics.ListAPIView):
    """List all service categories with counts of active services."""

    permission_classes = [permissions.AllowAny]
    serializer_class = CategorySerializer

    def get_queryset(self):
        return Category.objects.annotate(
            service_count=Count("services", filter=Q(services__is_active=True))
        ).order_by("display_order", "name")


class ServiceViewSet(viewsets.ModelViewSet):
    """Public read access to active services; Admin CRUD for managing services."""

    serializer_class = ServiceSerializer

    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            return [permissions.AllowAny()]
        return [permissions.IsAdminUser()]

    def get_queryset(self):
        queryset = Service.objects.select_related("category").all()
        include_inactive = self.request.query_params.get("include_inactive", "").lower() == "true"

        if not (include_inactive and self.request.user.is_authenticated and self.request.user.is_staff):
            queryset = queryset.filter(is_active=True)

        category = self.request.query_params.get("category", "").strip()
        if category:
            if category.isdigit():
                queryset = queryset.filter(category_id=int(category))
            else:
                queryset = queryset.filter(category__slug=category)

        search = self.request.query_params.get("search", "").strip()
        if search:
            queryset = queryset.filter(
                Q(title__icontains=search)
                | Q(tagline__icontains=search)
                | Q(description__icontains=search)
                | Q(location__icontains=search)
                | Q(category__name__icontains=search)
            )

        min_price = self.request.query_params.get("min_price")
        max_price = self.request.query_params.get("max_price")
        if min_price:
            try:
                queryset = queryset.filter(price__gte=float(min_price))
            except ValueError:
                pass
        if max_price:
            try:
                queryset = queryset.filter(price__lte=float(max_price))
            except ValueError:
                pass

        allowed_ordering = {
            "price": "price",
            "-price": "-price",
            "rating": "rating",
            "-rating": "-rating",
            "created_at": "created_at",
            "-created_at": "-created_at",
            "title": "title",
        }
        ordering = self.request.query_params.get("ordering", "-created_at")
        return queryset.order_by(allowed_ordering.get(ordering, "-created_at"))
