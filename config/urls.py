from django.contrib import admin
from django.urls import include, path

admin.site.site_header = "ApnaServo Admin"
admin.site.site_title = "ApnaServo Admin"
admin.site.index_title = "Dashboard"

urlpatterns = [
    path("admin/", admin.site.urls),
    path("", include("core.urls")),
]
