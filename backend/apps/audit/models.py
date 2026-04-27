from django.db import models
from django.conf import settings

class AuditLog(models.Model):
    class Action(models.TextChoices):
        LOGIN = 'login', 'User Login'
        LOGOUT = 'logout', 'User Logout'
        DOC_VIEW = 'doc_view', 'Document Viewed'
        DOC_VERIFY = 'doc_verify', 'Document Verified'
        STATUS_CHANGE = 'status_change', 'Application Status Changed'
        USER_TOGGLE = 'user_toggle', 'User Account Toggled'
        DATA_EXPORT = 'data_export', 'Data Exported'

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.SET_NULL, 
        null=True, 
        related_name='audit_logs'
    )
    action = models.CharField(max_length=50, choices=Action.choices)
    resource_type = models.CharField(max_length=100) # e.g. 'Application', 'Document'
    resource_id = models.CharField(max_length=255, null=True, blank=True)
    
    changes = models.JSONField(null=True, blank=True) # {'old': ..., 'new': ...}
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.TextField(null=True, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'audit_logs'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user} - {self.get_action_display()} at {self.created_at}"
