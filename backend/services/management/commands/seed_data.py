"""Seed initial categories, services (Barber Shop, Hotels, Function Halls), users, and sample bookings."""

from datetime import timedelta
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.utils import timezone

from bookings.models import Booking
from services.models import Category, Service

User = get_user_model()


class Command(BaseCommand):
    help = "Seed MetroBook with categories, services, demo users, and sample bookings."

    def handle(self, *args, **options):
        admin_user, admin_created = User.objects.get_or_create(
            username="admin",
            defaults={
                "email": "admin@metrobook.local",
                "full_name": "Site Admin",
                "phone": "+91 98765 00001",
                "is_staff": True,
                "is_superuser": True,
            },
        )
        if admin_created:
            admin_user.set_password("Admin@1234")
            admin_user.save()
            self.stdout.write(self.style.SUCCESS("Created admin user: admin"))
        elif admin_user.full_name == "ReserveHub Admin":
            admin_user.full_name = "Site Admin"
            admin_user.email = "admin@metrobook.local"
            admin_user.save(update_fields=["full_name", "email"])

        customer_user, cust_created = User.objects.get_or_create(
            username="alex",
            defaults={
                "email": "alex@example.com",
                "full_name": "Alex Morgan",
                "phone": "+91 98765 43210",
                "is_staff": False,
            },
        )
        if cust_created:
            customer_user.set_password("Customer@1234")
            customer_user.save()
            self.stdout.write(self.style.SUCCESS("Created customer user: alex"))

        categories_data = [
            {
                "name": "Barber Shop",
                "slug": "barber-shop",
                "description": "Haircuts, fades, beard trims, and hot towel shaves.",
                "icon": "scissors",
                "display_order": 1,
            },
            {
                "name": "Hotels",
                "slug": "hotels",
                "description": "City rooms, family suites, and weekend stays.",
                "icon": "hotel",
                "display_order": 2,
            },
            {
                "name": "Function Halls",
                "slug": "function-halls",
                "description": "Wedding halls, banquet spaces, and conference rooms.",
                "icon": "building-2",
                "display_order": 3,
            },
        ]

        categories = {}
        for cat in categories_data:
            obj, _ = Category.objects.update_or_create(
                slug=cat["slug"],
                defaults={
                    "name": cat["name"],
                    "description": cat["description"],
                    "icon": cat["icon"],
                    "display_order": cat["display_order"],
                },
            )
            categories[cat["slug"]] = obj

        services_data = [
            # Barber Shop
            {
                "category": categories["barber-shop"],
                "title": "Cedar Street Classic Cut",
                "slug": "cedar-street-classic-cut",
                "tagline": "Consultation, scissor or clipper cut, wash & styling",
                "description": (
                    "45-minute appointment with a senior barber. Includes wash, precision cut, "
                    "neck shave with warm lather, and matte finish styling."
                ),
                "location": "42 Cedar Street, Anna Nagar",
                "price": "35.00",
                "price_unit": "per session",
                "capacity": 1,
                "duration_minutes": 45,
                "amenities": ["Hair Wash", "Hot Towel", "Neck Shave", "Styling"],
                "image_url": "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=1000&q=80",
                "rating": "4.9",
            },
            {
                "category": categories["barber-shop"],
                "title": "Beard Trim & Hot Towel Shave",
                "slug": "beard-trim-hot-towel-shave",
                "tagline": "Sharp line-up, steam towel & conditioning oil",
                "description": (
                    "Clean beard shaping or full straight-razor shave paired with eucalyptus steam towels, "
                    "cold towel close, and soothing aftershave balm."
                ),
                "location": "18 Market Road, T. Nagar",
                "price": "28.00",
                "price_unit": "per session",
                "capacity": 1,
                "duration_minutes": 35,
                "amenities": ["Steam Towel", "Straight Razor", "Beard Oil"],
                "image_url": "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1000&q=80",
                "rating": "4.8",
            },
            {
                "category": categories["barber-shop"],
                "title": "Complete Haircut & Beard Combo",
                "slug": "complete-haircut-beard-combo",
                "tagline": "Full haircut, beard detailing & relaxing scalp massage",
                "description": (
                    "Our all-in-one 75-minute grooming session covering a fresh fade or scissor cut, "
                    "beard sculpting, and an invigorating scalp massage."
                ),
                "location": "95 Cathedral Lane, Mylapore",
                "price": "58.00",
                "price_unit": "per session",
                "capacity": 1,
                "duration_minutes": 75,
                "amenities": ["Haircut + Beard", "Scalp Massage", "Hair Wash", "Hot Towel"],
                "image_url": "https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=1000&q=80",
                "rating": "4.9",
            },
            # Hotels
            {
                "category": categories["hotels"],
                "title": "Parkview King Suite",
                "slug": "parkview-king-suite",
                "tagline": "Corner king room with balcony, breakfast & pool access",
                "description": (
                    "Bright corner suite overlooking the city park with a king bed, seating lounge, "
                    "high-speed Wi-Fi, rain shower, and daily buffet breakfast for two."
                ),
                "location": "14 Marina Drive, Egmore",
                "price": "165.00",
                "price_unit": "per night",
                "capacity": 3,
                "duration_minutes": 1440,
                "amenities": ["King Bed", "Breakfast Included", "Swimming Pool", "Free Wi-Fi", "Parking"],
                "image_url": "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=80",
                "rating": "4.8",
            },
            {
                "category": categories["hotels"],
                "title": "Seaside Garden Family Room",
                "slug": "seaside-garden-family-room",
                "tagline": "Spacious ground-floor villa room steps from the beach",
                "description": (
                    "Comfortable family room with two queen beds, private sit-out patio, mini fridge, "
                    "and direct walkway to the coastal lawn."
                ),
                "location": "East Coast Road, Kovalam",
                "price": "210.00",
                "price_unit": "per night",
                "capacity": 4,
                "duration_minutes": 1440,
                "amenities": ["Private Patio", "2 Queen Beds", "Breakfast", "Beach Access", "Wi-Fi"],
                "image_url": "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1000&q=80",
                "rating": "4.7",
            },
            {
                "category": categories["hotels"],
                "title": "Central Station Business Room",
                "slug": "central-station-business-room",
                "tagline": "Quiet work-ready room near the commercial district",
                "description": (
                    "Clean, modern room designed for short work trips with an ergonomic desk, "
                    "coffee maker, soundproof windows, and 24-hour front desk check-in."
                ),
                "location": "88 Mount Road, Guindy",
                "price": "115.00",
                "price_unit": "per night",
                "capacity": 2,
                "duration_minutes": 1440,
                "amenities": ["Work Desk", "Coffee Maker", "24h Check-in", "Gym", "Wi-Fi"],
                "image_url": "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1000&q=80",
                "rating": "4.6",
            },
            # Function Halls
            {
                "category": categories["function-halls"],
                "title": "Sri Lakshmi Grand Mandapam",
                "slug": "sri-lakshmi-grand-mandapam",
                "tagline": "Air-conditioned wedding hall with dining & stage setup",
                "description": (
                    "Large pillarless main hall seating up to 450 guests, paired with a separate 250-seat "
                    "dining hall, green rooms, backup generator, and valet parking."
                ),
                "location": "210 Arcot Road, Vadapalani",
                "price": "1400.00",
                "price_unit": "per event",
                "capacity": 450,
                "duration_minutes": 720,
                "amenities": ["450 Seating", "Central AC", "Dining Hall", "2 Green Rooms", "Parking"],
                "image_url": "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1000&q=80",
                "rating": "4.9",
            },
            {
                "category": categories["function-halls"],
                "title": "Lotus Courtyard Lawn & Hall",
                "slug": "lotus-courtyard-lawn-hall",
                "tagline": "Indoor banquet hall with open garden courtyard",
                "description": (
                    "Well-suited for receptions, engagement ceremonies, and family milestones. "
                    "Includes indoor AC hall, open lawn, catering prep kitchen, and sound system."
                ),
                "location": "12 Velachery Main Road",
                "price": "950.00",
                "price_unit": "per event",
                "capacity": 220,
                "duration_minutes": 600,
                "amenities": ["Garden Lawn", "AC Hall", "Kitchen Area", "Sound System", "Power Backup"],
                "image_url": "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1000&q=80",
                "rating": "4.8",
            },
            {
                "category": categories["function-halls"],
                "title": "Tech Park Conference Hall",
                "slug": "tech-park-conference-hall",
                "tagline": "Equipped auditorium for seminars, workshops & launches",
                "description": (
                    "Theatre-style hall with dual projectors, wireless microphones, high-speed internet, "
                    "registration lobby, and tea/lunch breakout zone."
                ),
                "location": "OMR IT Corridor, Thoraipakkam",
                "price": "780.00",
                "price_unit": "per event",
                "capacity": 300,
                "duration_minutes": 480,
                "amenities": ["Dual Projectors", "Fiber Wi-Fi", "Breakout Lobby", "Stage & Mics"],
                "image_url": "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1000&q=80",
                "rating": "4.7",
            },
        ]

        # Remove previous sample services if re-seeding with updated natural names
        new_slugs = [item["slug"] for item in services_data]
        Service.objects.exclude(slug__in=new_slugs).delete()

        created_services = {}
        for item in services_data:
            obj, _ = Service.objects.update_or_create(
                slug=item["slug"],
                defaults=item,
            )
            created_services[item["slug"]] = obj

        if not Booking.objects.exists():
            today = timezone.localdate()
            Booking.objects.create(
                user=customer_user,
                service=created_services["cedar-street-classic-cut"],
                booking_date=today + timedelta(days=2),
                time_slot="11:30 AM",
                guests=1,
                event_type="Haircut",
                special_requests="Mid fade on the sides, keep length on top.",
                total_price="35.00",
                status=Booking.STATUS_CONFIRMED,
            )
            Booking.objects.create(
                user=customer_user,
                service=created_services["parkview-king-suite"],
                booking_date=today + timedelta(days=5),
                end_date=today + timedelta(days=7),
                time_slot="3:00 PM Check-in",
                guests=2,
                event_type="Weekend Stay",
                special_requests="Prefer quiet room away from elevator.",
                total_price="330.00",
                status=Booking.STATUS_PENDING,
            )
            Booking.objects.create(
                user=customer_user,
                service=created_services["lotus-courtyard-lawn-hall"],
                booking_date=today + timedelta(days=14),
                time_slot="Full Day (9:00 AM - 10:00 PM)",
                guests=160,
                event_type="Engagement Reception",
                special_requests="Need round tables for 160 guests.",
                total_price="950.00",
                status=Booking.STATUS_CONFIRMED,
            )

        self.stdout.write(self.style.SUCCESS("Successfully seeded MetroBook database."))
