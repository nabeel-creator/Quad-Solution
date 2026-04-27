from rest_framework import viewsets, permissions, parsers, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Document
from .serializers import DocumentSerializer

class DocumentViewSet(viewsets.ModelViewSet):
    serializer_class = DocumentSerializer
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [parsers.MultiPartParser, parsers.FormParser, parsers.JSONParser]

    def get_queryset(self):
        user = self.request.user
        if user.is_admin_role():
            return Document.objects.all()
        return Document.objects.filter(provider__user=user)

    def perform_create(self, serializer):
        provider = self.request.user.provider_profile
        
        # Save the original file name
        file_obj = self.request.data.get('file')
        file_name = file_obj.name if file_obj else 'Unknown'

        serializer.save(provider=provider, file_name=file_name)

    @action(detail=True, methods=['patch'])
    def verify(self, request, pk=None):
        if not request.user.is_admin_role():
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
            
        doc = self.get_object()
        new_status = request.data.get('verification_status')
        expiration_date = request.data.get('expiration_date')
        
        if not new_status:
            return Response({'detail': 'verification_status is required.'}, status=status.HTTP_400_BAD_REQUEST)
            
        doc.verification_status = new_status
        if expiration_date:
            doc.expiration_date = expiration_date
        doc.save()
        
        # Audit Log
        from apps.audit.utils import log_event
        log_event(
            user=request.user,
            action='doc_verify',
            resource_type='Document',
            resource_id=str(doc.id),
            changes={'status': new_status},
            request=request
        )

        # Notification for provider
        if doc.provider:
            from apps.notifications.models import Notification
            Notification.objects.create(
                recipient=doc.provider.user,
                title=f"Document Verified: {doc.get_document_type_display()}",
                message=f"Your document '{doc.file_name}' has been {doc.get_verification_status_display()}.",
                application=doc.application
            )

        return Response(self.get_serializer(doc).data)
