from django.conf import settings


def site(request):
    return {
        "play_url": settings.PLAY_STORE_URL,
        "app_url": settings.APP_STORE_URL,
        "contact_email": settings.CONTACT_EMAIL,
        "legal_updated": settings.LEGAL_UPDATED,
    }
