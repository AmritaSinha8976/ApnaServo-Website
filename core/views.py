import io

import qrcode
import qrcode.image.svg
from django.conf import settings
from django.core.validators import validate_email
from django.core.exceptions import ValidationError
from django.http import JsonResponse
from django.shortcuts import redirect, render
from django.templatetags.static import static
from django.urls import reverse
from django.views.decorators.http import require_POST

from .models import PartnerApplication

# (name, icon id from _icons.html, description)
SERVICES = [
    ("AC Repair & Service", "snow", "Cleaning, gas refill and repair"),
    ("Electrician", "bolt", "Wiring, fans, switchboards, MCB"),
    ("Plumber", "drop", "Taps, leaks, drains, water motors"),
    ("Carpenter", "hammer", "Doors, locks, furniture fixes"),
    ("Painting", "roller", "Walls, touch-ups, damp repair"),
    ("Interior Design", "sofa", "Room planning and styling"),
    ("Cleaning", "sparkle", "Home, bathroom, sofa, deep clean"),
    ("Laundry", "shirt", "Wash, iron, dry clean pickup"),
    ("Pest Control", "bug", "Safe treatment for every room"),
    ("Appliances", "washer", "Washing machine, fridge, geyser"),
    ("RO Service", "filter", "Filter change, repair, install"),
    ("Commercial", "building", "Office, shop, hotel, warehouse"),
]

FEATURES_LEFT = [("Verified Pros", "shield"), ("Schedule", "calendar"), ("Live Tracking", "pin"), ("OTP Safety", "lock")]
FEATURES_RIGHT = [("Offers", "tag"), ("My Bookings", "receipt"), ("AI Assistance", "chat"), ("Commercial", "building")]

# (display text, count-up target or None, label, icon)
STATS = [(str(len(SERVICES)), len(SERVICES), "services", "grid"), ("Android & iOS", None, "apps for customers", "users")]


def _qr_svg(url):
    img = qrcode.make(url, image_factory=qrcode.image.svg.SvgPathImage, box_size=10)
    buf = io.BytesIO()
    img.save(buf)
    return buf.getvalue().decode()


def home(request):
    return render(request, "core/home.html", {
        "services": SERVICES,
        "features_left": FEATURES_LEFT,
        "features_right": FEATURES_RIGHT,
        "stats": STATS,
        "professions": [s[0] for s in SERVICES],
        "qr_svg": _qr_svg(request.build_absolute_uri(reverse("get_app"))),
    })


def privacy(request):
    return render(request, "core/privacy.html")


def terms(request):
    return render(request, "core/terms.html")


def get_app(request):
    """QR target: send iPhone/iPad to the App Store, everything else to Google Play."""
    ua = request.META.get("HTTP_USER_AGENT", "").lower()
    if "iphone" in ua or "ipad" in ua or "ipod" in ua:
        return redirect(settings.APP_STORE_URL)
    return redirect(settings.PLAY_STORE_URL)


def favicon(request):
    return redirect(static("core/img/favicon.ico"), permanent=True)


def webmanifest(request):
    return JsonResponse({
        "name": "ApnaServo",
        "short_name": "ApnaServo",
        "description": "Home services at your doorstep",
        "start_url": "/",
        "display": "browser",
        "theme_color": "#5e2528",
        "background_color": "#fdf4f0",
        "icons": [
            {"src": static("core/img/icon-192.png"), "sizes": "192x192", "type": "image/png"},
            {"src": static("core/img/icon-512.png"), "sizes": "512x512", "type": "image/png"},
        ],
    }, content_type="application/manifest+json")


@require_POST
def partner_apply(request):
    """Save a partner application; it shows up in the admin panel."""
    f = request.POST
    if f.get("website"):  # honeypot
        return JsonResponse({"ok": True})
    data = {k: f.get(k, "").strip()[:2000] for k in
            ("name", "phone", "email", "city", "profession", "experience", "about")}
    errors = {}
    if len(data["name"]) < 2:
        errors["name"] = "Enter your name."
    digits = "".join(c for c in data["phone"] if c.isdigit())
    if not 10 <= len(digits) <= 13:
        errors["phone"] = "Enter a valid phone number."
    if not data["city"]:
        errors["city"] = "Enter your city."
    if not data["profession"]:
        errors["profession"] = "Tell us what work you do."
    if data["email"]:
        try:
            validate_email(data["email"])
        except ValidationError:
            errors["email"] = "Enter a valid email."
    if errors:
        return JsonResponse({"ok": False, "errors": errors}, status=400)

    PartnerApplication.objects.create(**data)
    return JsonResponse({"ok": True})
