"""Models for service categories and bookable services."""

from django.db import models
from django.utils.text import slugify


class Category(models.Model):
    """Service category such as Barber Shop, Hotels, or Function Halls."""

    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=100, unique=True)
    description = models.TextField(blank=True)
    icon = models.CharField(max_length=50, default="sparkles")
    display_order = models.PositiveIntegerField(default=0)

    class Meta:
        verbose_name_plural = "Categories"
        ordering = ["display_order", "name"]

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class Service(models.Model):
    """Dynamic bookable service stored in MySQL and displayed in React."""

    PRICE_UNIT_CHOICES = [
        ("per session", "Per Session"),
        ("per night", "Per Night"),
        ("per event", "Per Event"),
        ("per hour", "Per Hour"),
    ]

    category = models.ForeignKey(
        Category,
        on_delete=models.PROTECT,
        related_name="services",
    )
    title = models.CharField(max_length=180)
    slug = models.SlugField(max_length=220, unique=True, blank=True)
    tagline = models.CharField(max_length=220, blank=True)
    description = models.TextField()
    location = models.CharField(max_length=180)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    price_unit = models.CharField(
        max_length=40,
        choices=PRICE_UNIT_CHOICES,
        default="per session",
    )
    capacity = models.PositiveIntegerField(default=1)
    duration_minutes = models.PositiveIntegerField(default=60)
    amenities = models.JSONField(default=list, blank=True)
    image_url = models.URLField(max_length=500, blank=True)
    rating = models.DecimalField(max_digits=3, decimal_places=1, default=4.8)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def save(self, *args, **kwargs):
        if not self.slug:
            base_slug = slugify(self.title) or "service"
            candidate = base_slug
            counter = 1
            while Service.objects.filter(slug=candidate).exclude(pk=self.pk).exists():
                candidate = f"{base_slug}-{counter}"
                counter += 1
            self.slug = candidate
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.title} ({self.category.name})"
