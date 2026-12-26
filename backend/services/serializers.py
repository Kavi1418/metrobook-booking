"""Serializers for categories and dynamic services."""

from rest_framework import serializers

from .models import Category, Service


class CategorySerializer(serializers.ModelSerializer):
    """Category details including active service count."""

    service_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Category
        fields = ["id", "name", "slug", "description", "icon", "display_order", "service_count"]


class ServiceSerializer(serializers.ModelSerializer):
    """Full service serializer supporting CRUD from the Admin Panel."""

    category_name = serializers.CharField(source="category.name", read_only=True)
    category_slug = serializers.CharField(source="category.slug", read_only=True)
    category_icon = serializers.CharField(source="category.icon", read_only=True)

    class Meta:
        model = Service
        fields = [
            "id",
            "category",
            "category_name",
            "category_slug",
            "category_icon",
            "title",
            "slug",
            "tagline",
            "description",
            "location",
            "price",
            "price_unit",
            "capacity",
            "duration_minutes",
            "amenities",
            "image_url",
            "rating",
            "is_active",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "slug", "created_at", "updated_at"]

    def validate_price(self, value):
        if value <= 0:
            raise serializers.ValidationError("Price must be greater than zero.")
        return value

    def validate_capacity(self, value):
        if value < 1:
            raise serializers.ValidationError("Capacity must be at least 1.")
        return value

    def validate_amenities(self, value):
        if value is None:
            return []
        if not isinstance(value, list):
            raise serializers.ValidationError("Amenities must be a list of feature labels.")
        return [str(item).strip() for item in value if str(item).strip()]
