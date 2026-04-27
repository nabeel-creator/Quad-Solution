from rest_framework import serializers
from .models import Document

class DocumentSerializer(serializers.ModelSerializer):
    document_type_display = serializers.CharField(source='get_document_type_display', read_only=True)
    verification_status_display = serializers.CharField(source='get_verification_status_display', read_only=True)
    
    class Meta:
        model = Document
        fields = (
            'id', 'provider', 'application', 'document_type', 'document_type_display', 
            'file', 'file_name', 'verification_status', 'verification_status_display', 
            'expiration_date', 'is_archived', 'uploaded_at', 'updated_at'
        )
        read_only_fields = ('provider', 'verification_status', 'uploaded_at', 'updated_at', 'file_name')
