"""Booking and reservation model."""

import uuid
from django.conf import settings
from django.db import models


class Booking(models.Model):
    """Customer reservation for a Barber Shop, Hotel, or Function Hall service."""

    STATUS_PENDING = "pending"
    STATUS_CONFIRMED = "confirmed"
    STATUS_COMPLETED = "completed"
    STATUS_CANCELLED = "cancelled"

    STATUS_CHOICES = [
        (STATUS_PENDING, "Pending"),
        (STATUS_CONFIRMED, "Confirmed"),
        (STATUS_COMPLETED, "Completed"),
        (STATUS_CANCELLED, "Cancelled"),
    ]

    reference_code = models.CharField(max_length=16, unique=True, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="bookings",
    )
    service = models.ForeignKey(
        "services.Service",
        on_delete=models.CASCADE,
        related_name="bookings",
    )
    booking_date = models.DateField()
    end_date = models.DateField(null=True, blank=True)
    time_slot = models.CharField(max_length=60, blank=True)
    guests = models.PositiveIntegerField(default=1)
    event_type = models.CharField(max_length=120, blank=True)
    special_requests = models.TextField(blank=True)
    total_price = models.DecimalField(max_digits=12, decimal_places=2)
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default=STATUS_PENDING,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def save(self, *args, **kwargs):
        if not self.reference_code:
            while True:
                candidate = f"RES-{uuid.uuid4().hex[:6].upper()}"
                if not Booking.objects.filter(reference_code=candidate).exists():
                    self.reference_code = candidate
                    break
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.reference_code} - {self.service.title} ({self.status})"
