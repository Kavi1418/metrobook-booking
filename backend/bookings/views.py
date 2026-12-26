"""API views for customer bookings, availability checks, and admin booking management."""

from django.db.models import Count, Q, Sum
from django.shortcuts import get_object_or_404
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView

from services.models import Category, Service

from .models import Booking
from .serializers import BookingSerializer, BookingStatusUpdateSerializer


class BookingViewSet(viewsets.ModelViewSet):
    """Manage reservations: customers create/view/cancel theirs; admins manage all."""

    serializer_class = BookingSerializer
    permission_classes = [permissions.IsAuthenticated]
    http_method_names = ["get", "post", "patch", "delete", "head", "options"]

    def get_queryset(self):
        qs = Booking.objects.select_related("user", "service", "service__category").all()
        if not self.request.user.is_staff:
            qs = qs.filter(user=self.request.user)

        status_filter = self.request.query_params.get("status", "").strip().lower()
        if status_filter:
            qs = qs.filter(status=status_filter)

        category_filter = self.request.query_params.get("category", "").strip()
        if category_filter:
            qs = qs.filter(service__category__slug=category_filter)

        search = self.request.query_params.get("search", "").strip()
        if search:
            qs = qs.filter(
                Q(reference_code__icontains=search)
                | Q(service__title__icontains=search)
                | Q(user__username__icontains=search)
                | Q(user__full_name__icontains=search)
                | Q(user__email__icontains=search)
            )

        return qs.order_by("-created_at")

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def destroy(self, request, *args, **kwargs):
        if not request.user.is_staff:
            return Response(
                {"detail": "Only administrators can permanently delete bookings."},
                status=status.HTTP_403_FORBIDDEN,
            )
        return super().destroy(request, *args, **kwargs)

    @action(detail=True, methods=["patch"], url_path="status")
    def update_status(self, request, pk=None):
        """Allow admins to set any status, or customers to cancel their own active booking."""
        booking = self.get_object()
        serializer = BookingStatusUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        new_status = serializer.validated_data["status"]

        if not request.user.is_staff:
            if booking.user_id != request.user.id:
                return Response(
                    {"detail": "You do not have permission to modify this booking."},
                    status=status.HTTP_403_FORBIDDEN,
                )
            if new_status != Booking.STATUS_CANCELLED:
                return Response(
                    {"detail": "Customers can only cancel their own bookings."},
                    status=status.HTTP_403_FORBIDDEN,
                )
            if booking.status in (Booking.STATUS_COMPLETED, Booking.STATUS_CANCELLED):
                return Response(
                    {"detail": f"Cannot cancel a booking that is already {booking.status}."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        booking.status = new_status
        booking.save(update_fields=["status", "updated_at"])
        return Response(BookingSerializer(booking).data)


class ServiceAvailabilityView(APIView):
    """Return booked slots or date ranges for a given service so the UI prevents conflicts."""

    permission_classes = [permissions.AllowAny]

    def get(self, request, service_id):
        service = get_object_or_404(Service.objects.select_related("category"), pk=service_id)
        active_bookings = Booking.objects.filter(
            service=service,
            status__in=[Booking.STATUS_PENDING, Booking.STATUS_CONFIRMED],
        )

        date_param = request.query_params.get("date", "").strip()
        booked_slots = []
        full_day_booked = False

        if date_param:
            date_bookings = active_bookings.filter(booking_date=date_param)
            booked_slots = list(date_bookings.values_list("time_slot", flat=True))
            full_day_booked = any("full day" in (s or "").lower() for s in booked_slots)

        booked_ranges = []
        if service.category.slug == "hotels":
            booked_ranges = [
                {
                    "start": b.booking_date.isoformat(),
                    "end": b.end_date.isoformat() if b.end_date else b.booking_date.isoformat(),
                }
                for b in active_bookings.order_by("booking_date")[:50]
            ]

        return Response(
            {
                "service_id": service.id,
                "category_slug": service.category.slug,
                "date": date_param or None,
                "booked_slots": booked_slots,
                "full_day_booked": full_day_booked,
                "booked_ranges": booked_ranges,
            }
        )


class AdminDashboardStatsView(APIView):
    """Summary metrics for the Admin Panel dashboard."""

    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        total_services = Service.objects.count()
        active_services = Service.objects.filter(is_active=True).count()
        total_bookings = Booking.objects.count()
        pending_bookings = Booking.objects.filter(status=Booking.STATUS_PENDING).count()
        confirmed_bookings = Booking.objects.filter(status=Booking.STATUS_CONFIRMED).count()
        completed_bookings = Booking.objects.filter(status=Booking.STATUS_COMPLETED).count()
        cancelled_bookings = Booking.objects.filter(status=Booking.STATUS_CANCELLED).count()

        revenue = (
            Booking.objects.filter(
                status__in=[Booking.STATUS_CONFIRMED, Booking.STATUS_COMPLETED]
            ).aggregate(total=Sum("total_price"))["total"]
            or 0
        )

        by_category = list(
            Category.objects.annotate(
                services_count=Count("services", distinct=True),
                bookings_count=Count("services__bookings", distinct=True),
            ).values("id", "name", "slug", "services_count", "bookings_count")
        )

        return Response(
            {
                "total_services": total_services,
                "active_services": active_services,
                "total_bookings": total_bookings,
                "pending_bookings": pending_bookings,
                "confirmed_bookings": confirmed_bookings,
                "completed_bookings": completed_bookings,
                "cancelled_bookings": cancelled_bookings,
                "confirmed_revenue": float(revenue),
                "by_category": by_category,
            }
        )
