from django.db import models
from apps.users.models import ProviderProfile
from apps.applications.models import Application

def document_upload_path(instance, filename):
    # Upload to media/documents/provider_<id>/<filename>
    return f"documents/provider_{instance.provider.id}/{filename}"

class Document(models.Model):
    class DocType(models.TextChoices):
        CV = 'cv', 'CV/Resume'
        LICENSE = 'license', 'Medical License'
        DEA = 'dea', 'DEA Certificate'
        BOARD = 'board', 'Board Certification'
        MALPRACTICE = 'malpractice', 'Malpractice Insurance'
        DIPLOMA = 'diploma', 'Diploma (Medical School/Residency/Etc.)'
        PHOTO_ID = 'photo_id', 'Photo ID'
        IMMUNIZATION = 'immunization', 'Immunization Record'
        OTHER = 'other', 'Other Document'

    class VerificationStatus(models.TextChoices):
        PENDING = 'pending', 'Pending Verification'
        APPROVED = 'approved', 'Approved'
        REJECTED = 'rejected', 'Rejected'
        CLARIFICATION = 'clarification', 'Needs Clarification'

    provider = models.ForeignKey(ProviderProfile, on_delete=models.CASCADE, related_name='documents')
    application = models.ForeignKey(Application, on_delete=models.SET_NULL, null=True, blank=True, related_name='documents')
    
    document_type = models.CharField(max_length=50, choices=DocType.choices, default=DocType.OTHER)
    file = models.FileField(upload_to=document_upload_path)
    file_name = models.CharField(max_length=255)
    
    verification_status = models.CharField(max_length=50, choices=VerificationStatus.choices, default=VerificationStatus.PENDING)
    expiration_date = models.DateField(null=True, blank=True)
    is_archived = models.BooleanField(default=False)
    
    uploaded_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'documents'
        ordering = ['-uploaded_at']

    def __str__(self):
        return f"{self.get_document_type_display()} for {self.provider}"
