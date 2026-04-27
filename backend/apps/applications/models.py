from django.db import models
from django.conf import settings
from apps.users.models import ProviderProfile
import uuid

class Application(models.Model):
    class AppType(models.TextChoices):
        INITIAL = 'initial', 'Initial Credentialing'
        RE_CRED = 're_cred', 'Re-credentialing'
        PRIVILEGING = 'privileging', 'Privileging'
        INTERIM = 'interim', 'Interim Update'
        INSURANCE = 'insurance', 'Insurance Panel Enrollment'

    class AppStatus(models.TextChoices):
        DRAFT = 'draft', 'Draft'
        SUBMITTED = 'submitted', 'Submitted'
        IN_REVIEW = 'in_review', 'In Review'
        PENDING_INFO = 'pending_info', 'Pending Information'
        VERIFICATION = 'verification', 'Verification in Progress'
        COMMITTEE = 'committee', 'Committee Review'
        APPROVED = 'approved', 'Approved'
        CONDITIONAL = 'conditional', 'Conditionally Approved'
        DENIED = 'denied', 'Denied'
        WITHDRAWN = 'withdrawn', 'Withdrawn'
        EXPIRED = 'expired', 'Expired'

    provider = models.ForeignKey(ProviderProfile, on_delete=models.CASCADE, related_name='applications')
    application_type = models.CharField(max_length=50, choices=AppType.choices, default=AppType.INITIAL)
    status = models.CharField(max_length=50, choices=AppStatus.choices, default=AppStatus.DRAFT)
    tracking_id = models.CharField(max_length=50, unique=True, blank=True)
    
    assigned_to = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True, 
        related_name='assigned_applications'
    )
    
    # Store dynamic wizard form answers here
    form_data = models.JSONField(default=dict, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    submitted_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = 'applications'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.tracking_id} - {self.get_application_type_display()}"

    def save(self, *args, **kwargs):
        if not self.tracking_id:
            # Simple tracking ID generation e.g., QS-YYYYMM-<UUID-prefix>
            import datetime
            now = datetime.datetime.now()
            uuid_prefix = str(uuid.uuid4())[:6].upper()
            self.tracking_id = f"QS-{now.strftime('%Y%m')}-{uuid_prefix}"
        super().save(*args, **kwargs)


class StatusHistory(models.Model):
    application = models.ForeignKey(Application, on_delete=models.CASCADE, related_name='status_history')
    old_status = models.CharField(max_length=50, choices=Application.AppStatus.choices, null=True, blank=True)
    new_status = models.CharField(max_length=50, choices=Application.AppStatus.choices)
    changed_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'application_status_history'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.application.tracking_id}: {self.old_status} -> {self.new_status}"
