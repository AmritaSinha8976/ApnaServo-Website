from django.urls import path

from . import views

urlpatterns = [
    path("", views.home, name="home"),
    path("get-app/", views.get_app, name="get_app"),
    path("favicon.ico", views.favicon, name="favicon"),
    path("site.webmanifest", views.webmanifest, name="webmanifest"),
    path("partner/apply/", views.partner_apply, name="partner_apply"),
    path("privacy/", views.privacy, name="privacy"),
    path("terms/", views.terms, name="terms"),
]

# Local-only previews of the error pages (not available when DEBUG is off)
from django.conf import settings  # noqa: E402

if settings.DEBUG:
    from django.shortcuts import render  # noqa: E402

    urlpatterns += [
        path("404-preview/", lambda r: render(r, "404.html", status=404)),
        path("500-preview/", lambda r: render(r, "500.html", status=500)),
    ]
