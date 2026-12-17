from django.contrib import admin

from .models import PartnerApplication


@admin.register(PartnerApplication)
class PartnerApplicationAdmin(admin.ModelAdmin):
    list_display = ("name", "phone", "city", "profession", "experience", "status", "created_at")
    list_editable = ("status",)
    list_filter = ("status", "profession", "city", "created_at")
    search_fields = ("name", "phone", "email", "city", "profession", "about")
    date_hierarchy = "created_at"
    readonly_fields = ("created_at",)
