from rest_framework import serializers
from .models import Application, StatusHistory
from apps.users.serializers import ProviderProfileSerializer
from apps.documents.serializers import DocumentSerializer

class StatusHistorySerializer(serializers.ModelSerializer):
    changed_by_name = serializers.CharField(source='changed_by.full_name', read_only=True)

    class Meta:
        model = StatusHistory
        fields = ('id', 'old_status', 'new_status', 'changed_by', 'changed_by_name', 'notes', 'created_at')
        read_only_fields = ('changed_by', 'created_at')

class ApplicationSerializer(serializers.ModelSerializer):
    status_history = StatusHistorySerializer(many=True, read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    application_type_display = serializers.CharField(source='get_application_type_display', read_only=True)
    assigned_to_name = serializers.CharField(source='assigned_to.full_name', read_only=True)
    provider_name = serializers.CharField(source='provider.user.full_name', read_only=True)
    
    class Meta:
        model = Application
        fields = (
            'id', 'provider', 'provider_name', 'application_type', 'application_type_display', 
            'status', 'status_display', 'tracking_id', 'assigned_to', 'assigned_to_name',
            'form_data', 'created_at', 'updated_at', 'submitted_at', 'status_history'
        )
        read_only_fields = ('provider', 'tracking_id', 'created_at', 'updated_at', 'submitted_at')

class ApplicationReviewSerializer(ApplicationSerializer):
    provider_details = ProviderProfileSerializer(source='provider', read_only=True)
    documents = DocumentSerializer(many=True, read_only=True)
    provider_name = serializers.CharField(source='provider.user.full_name', read_only=True)
    
    class Meta(ApplicationSerializer.Meta):
        fields = ApplicationSerializer.Meta.fields + ('provider_details', 'documents', 'provider_name')
