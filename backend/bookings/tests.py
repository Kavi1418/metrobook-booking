"""Automated API tests covering auth, dynamic services, bookings, conflict prevention, and admin management."""

from datetime import timedelta

from django.contrib.auth import get_user_model
from django.urls import reverse
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from bookings.models import Booking
from services.models import Category, Service

User = get_user_model()


class ReserveHubAPITests(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_user(
            username="admin_test",
            email="admin@test.com",
            full_name="Test Admin",
            password="Password123!",
            is_staff=True,
            is_superuser=True,
        )
        self.customer = User.objects.create_user(
            username="john_doe",
            email="john@test.com",
            full_name="John Doe",
            password="Password123!",
        )
        self.barber_cat = Category.objects.create(name="Barber Shop", slug="barber-shop", icon="scissors")
        self.hotel_cat = Category.objects.create(name="Hotels", slug="hotels", icon="hotel")
        self.hall_cat = Category.objects.create(name="Function Halls", slug="function-halls", icon="building-2")

        self.barber_service = Service.objects.create(
            category=self.barber_cat,
            title="Classic Cut",
            description="Sharp haircut",
            location="Downtown",
            price="30.00",
            price_unit="per session",
            capacity=1,
            duration_minutes=45,
        )
        self.hotel_service = Service.objects.create(
            category=self.hotel_cat,
            title="Skyline Suite",
            description="Luxury suite",
            location="Marina Bay",
            price="150.00",
            price_unit="per night",
            capacity=3,
            duration_minutes=1440,
        )

    def test_register_and_login_flow(self):
        register_resp = self.client.post(
            reverse("auth-register"),
            {
                "username": "jane_smith",
                "email": "jane@example.com",
                "full_name": "Jane Smith",
                "phone": "555-0100",
                "password": "SecretPassword123",
                "confirm_password": "SecretPassword123",
            },
            format="json",
        )
        self.assertEqual(register_resp.status_code, status.HTTP_201_CREATED)
        self.assertIn("access", register_resp.data)
        self.assertEqual(register_resp.data["user"]["username"], "jane_smith")

        login_resp = self.client.post(
            reverse("auth-login"),
            {"identifier": "jane@example.com", "password": "SecretPassword123"},
            format="json",
        )
        self.assertEqual(login_resp.status_code, status.HTTP_200_OK)
        self.assertIn("access", login_resp.data)

    def test_public_services_and_admin_crud(self):
        # Public can list active services
        list_resp = self.client.get(reverse("service-list"))
        self.assertEqual(list_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(len(list_resp.data), 2)

        # Customer cannot create a service
        self.client.force_authenticate(user=self.customer)
        forbidden_resp = self.client.post(
            reverse("service-list"),
            {
                "category": self.hall_cat.id,
                "title": "Unauthorized Hall",
                "description": "Should fail",
                "location": "Center",
                "price": "500.00",
                "price_unit": "per event",
                "capacity": 200,
            },
            format="json",
        )
        self.assertEqual(forbidden_resp.status_code, status.HTTP_403_FORBIDDEN)

        # Admin can create, update, and delete a service
        self.client.force_authenticate(user=self.admin)
        create_resp = self.client.post(
            reverse("service-list"),
            {
                "category": self.hall_cat.id,
                "title": "Imperial Banquet Hall",
                "description": "Grand hall for weddings",
                "location": "Royal Ave",
                "price": "1200.00",
                "price_unit": "per event",
                "capacity": 350,
                "amenities": ["AC", "Stage", "Valet"],
            },
            format="json",
        )
        self.assertEqual(create_resp.status_code, status.HTTP_201_CREATED)
        created_id = create_resp.data["id"]

        patch_resp = self.client.patch(
            reverse("service-detail", args=[created_id]),
            {"price": "1350.00"},
            format="json",
        )
        self.assertEqual(patch_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(patch_resp.data["price"], "1350.00")

        delete_resp = self.client.delete(reverse("service-detail", args=[created_id]))
        self.assertEqual(delete_resp.status_code, status.HTTP_204_NO_CONTENT)

    def test_booking_pricing_and_conflict_prevention(self):
        self.client.force_authenticate(user=self.customer)
        tomorrow = timezone.localdate() + timedelta(days=1)
        checkout = tomorrow + timedelta(days=3)

        # Hotel booking calculates 3 nights * 150 = 450
        hotel_booking = self.client.post(
            reverse("booking-list"),
            {
                "service": self.hotel_service.id,
                "booking_date": tomorrow.isoformat(),
                "end_date": checkout.isoformat(),
                "guests": 2,
            },
            format="json",
        )
        self.assertEqual(hotel_booking.status_code, status.HTTP_201_CREATED)
        self.assertEqual(hotel_booking.data["total_price"], "450.00")
        self.assertEqual(hotel_booking.data["nights"], 3)

        # Overlapping hotel dates rejected
        overlap_booking = self.client.post(
            reverse("booking-list"),
            {
                "service": self.hotel_service.id,
                "booking_date": (tomorrow + timedelta(days=1)).isoformat(),
                "end_date": (checkout + timedelta(days=1)).isoformat(),
                "guests": 1,
            },
            format="json",
        )
        self.assertEqual(overlap_booking.status_code, status.HTTP_400_BAD_REQUEST)

        # Barber slot booking and duplicate slot rejection
        barber_booking = self.client.post(
            reverse("booking-list"),
            {
                "service": self.barber_service.id,
                "booking_date": tomorrow.isoformat(),
                "time_slot": "10:00 AM",
                "guests": 1,
            },
            format="json",
        )
        self.assertEqual(barber_booking.status_code, status.HTTP_201_CREATED)

        dup_barber = self.client.post(
            reverse("booking-list"),
            {
                "service": self.barber_service.id,
                "booking_date": tomorrow.isoformat(),
                "time_slot": "10:00 AM",
                "guests": 1,
            },
            format="json",
        )
        self.assertEqual(dup_barber.status_code, status.HTTP_400_BAD_REQUEST)

        # Admin confirms booking; customer can cancel
        booking_id = barber_booking.data["id"]
        self.client.force_authenticate(user=self.admin)
        confirm_resp = self.client.patch(
            reverse("booking-update-status", args=[booking_id]),
            {"status": Booking.STATUS_CONFIRMED},
            format="json",
        )
        self.assertEqual(confirm_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(confirm_resp.data["status"], Booking.STATUS_CONFIRMED)

        # Availability endpoint reports the confirmed barber slot
        avail_resp = self.client.get(
            reverse("service-availability", args=[self.barber_service.id]),
            {"date": tomorrow.isoformat()},
        )
        self.assertEqual(avail_resp.status_code, status.HTTP_200_OK)
        self.assertIn("10:00 AM", avail_resp.data["booked_slots"])

        # Admin stats endpoint summarizes counts and revenue
        stats_resp = self.client.get(reverse("admin-stats"))
        self.assertEqual(stats_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(stats_resp.data["total_bookings"], 2)
        self.assertEqual(stats_resp.data["confirmed_bookings"], 1)

