from django.db import models


class PartnerApplication(models.Model):
    STATUS = [("new", "New"), ("contacted", "Contacted"), ("onboarded", "Onboarded"), ("rejected", "Rejected")]

    name = models.CharField(max_length=100)
    phone = models.CharField(max_length=20)
    email = models.EmailField(blank=True)
    city = models.CharField(max_length=80)
    profession = models.CharField(max_length=100)
    experience = models.CharField(max_length=40, blank=True)
    about = models.TextField(blank=True)
    status = models.CharField(max_length=12, choices=STATUS, default="new")
    notes = models.TextField(blank=True, help_text="Internal notes, not shown to the applicant.")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.name} ({self.profession}, {self.city})"
