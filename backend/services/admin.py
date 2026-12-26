"""Django admin registration for categories and services."""

from django.contrib import admin

from .models import Category, Service


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "display_order")
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Service)
class ServiceAdmin(admin.ModelAdmin):
    list_display = ("title", "category", "location", "price", "price_unit", "capacity", "is_active")
    list_filter = ("category", "is_active")
    search_fields = ("title", "location", "description")
    prepopulated_fields = {"slug": ("title",)}
