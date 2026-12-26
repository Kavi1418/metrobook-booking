"""Django admin registration for bookings."""

from django.contrib import admin

from .models import Booking


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = (
        "reference_code",
        "user",
        "service",
        "booking_date",
        "end_date",
        "time_slot",
        "guests",
        "total_price",
        "status",
    )
    list_filter = ("status", "service__category")
    search_fields = ("reference_code", "user__username", "user__email", "service__title")
