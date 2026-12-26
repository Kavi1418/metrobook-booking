"""Serializers for creating, listing, and managing bookings."""

from django.utils import timezone
from rest_framework import serializers

from .models import Booking


class BookingSerializer(serializers.ModelSerializer):
    """Serializer with category-aware date/slot validation and price calculation."""

    service_title = serializers.CharField(source="service.title", read_only=True)
    service_location = serializers.CharField(source="service.location", read_only=True)
    service_image_url = serializers.CharField(source="service.image_url", read_only=True)
    service_price_unit = serializers.CharField(source="service.price_unit", read_only=True)
    category_name = serializers.CharField(source="service.category.name", read_only=True)
    category_slug = serializers.CharField(source="service.category.slug", read_only=True)
    user_name = serializers.SerializerMethodField()
    user_email = serializers.EmailField(source="user.email", read_only=True)
    user_phone = serializers.CharField(source="user.phone", read_only=True)
    nights = serializers.SerializerMethodField()

    class Meta:
        model = Booking
        fields = [
            "id",
            "reference_code",
            "user",
            "user_name",
            "user_email",
            "user_phone",
            "service",
            "service_title",
            "service_location",
            "service_image_url",
            "service_price_unit",
            "category_name",
            "category_slug",
            "booking_date",
            "end_date",
            "time_slot",
            "guests",
            "event_type",
            "special_requests",
            "total_price",
            "nights",
            "status",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "reference_code",
            "user",
            "total_price",
            "status",
            "created_at",
            "updated_at",
        ]

    def get_user_name(self, obj):
        return obj.user.full_name or obj.user.username

    def get_nights(self, obj):
        if obj.end_date and obj.booking_date and obj.end_date > obj.booking_date:
            return (obj.end_date - obj.booking_date).days
        return None

    def validate(self, attrs):
        service = attrs["service"]
        booking_date = attrs["booking_date"]
        end_date = attrs.get("end_date")
        time_slot = (attrs.get("time_slot") or "").strip()
        guests = attrs.get("guests", 1)

        if not service.is_active:
            raise serializers.ValidationError({"service": "This service is currently unavailable for booking."})

        today = timezone.localdate()
        if booking_date < today:
            raise serializers.ValidationError({"booking_date": "Booking date cannot be in the past."})

        if guests < 1 or guests > service.capacity:
            raise serializers.ValidationError(
                {"guests": f"Guest count must be between 1 and {service.capacity}."}
            )

        category_slug = service.category.slug
        active_statuses = [Booking.STATUS_PENDING, Booking.STATUS_CONFIRMED]

        if category_slug == "hotels":
            if not end_date:
                raise serializers.ValidationError({"end_date": "Check-out date is required for hotel stays."})
            if end_date <= booking_date:
                raise serializers.ValidationError({"end_date": "Check-out date must be after check-in date."})

            overlap = Booking.objects.filter(
                service=service,
                status__in=active_statuses,
                booking_date__lt=end_date,
                end_date__gt=booking_date,
            ).exists()
            if overlap:
                raise serializers.ValidationError(
                    {"booking_date": "Selected hotel dates overlap with an existing reservation."}
                )

            nights = (end_date - booking_date).days
            attrs["total_price"] = service.price * nights
            if not time_slot:
                attrs["time_slot"] = "3:00 PM Check-in"

        elif category_slug == "barber-shop":
            if not time_slot:
                raise serializers.ValidationError({"time_slot": "Please select an appointment time slot."})

            slot_taken = Booking.objects.filter(
                service=service,
                booking_date=booking_date,
                time_slot=time_slot,
                status__in=active_statuses,
            ).exists()
            if slot_taken:
                raise serializers.ValidationError(
                    {"time_slot": f"The {time_slot} slot is already reserved on {booking_date}."}
                )

            attrs["end_date"] = None
            attrs["total_price"] = service.price

        elif category_slug == "function-halls":
            slot = time_slot or "Full Day (9:00 AM - 10:00 PM)"
            attrs["time_slot"] = slot
            attrs["end_date"] = None

            same_day_active = Booking.objects.filter(
                service=service,
                booking_date=booking_date,
                status__in=active_statuses,
            )
            is_full_day = "full day" in slot.lower()
            if is_full_day and same_day_active.exists():
                raise serializers.ValidationError(
                    {"booking_date": "This function hall already has a reservation on the selected date."}
                )
            if same_day_active.filter(time_slot__icontains="full day").exists() or same_day_active.filter(time_slot=slot).exists():
                raise serializers.ValidationError(
                    {"time_slot": f"The {slot} slot is unavailable on {booking_date}."}
                )

            attrs["total_price"] = service.price

        else:
            attrs["total_price"] = service.price

        return attrs


class BookingStatusUpdateSerializer(serializers.Serializer):
    """Validate booking status transitions."""

    status = serializers.ChoiceField(choices=Booking.STATUS_CHOICES)
