from rest_framework import viewsets, permissions, status, filters
from rest_framework.response import Response
from rest_framework.decorators import action
from django_filters.rest_framework import DjangoFilterBackend
from django.utils import timezone
from .models import Application, StatusHistory
from .serializers import ApplicationSerializer, ApplicationReviewSerializer
from .reports import BoardReportGenerator
from .exports import QueueCSVExporter
from apps.audit.utils import log_event
from django.http import HttpResponse

class ApplicationViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['status', 'application_type', 'assigned_to']
    search_fields = ['tracking_id', 'provider__user__first_name', 'provider__user__last_name', 'provider__npi_number']
    ordering_fields = ['created_at', 'submitted_at', 'updated_at']
    ordering = ['-created_at']

    def get_serializer_class(self):
        if self.action in ['retrieve', 'review_status_update'] and self.request.user.is_admin_role():
            return ApplicationReviewSerializer
        return ApplicationSerializer

    def get_queryset(self):
        user = self.request.user
        if user.is_admin_role():
            return Application.objects.all()
        return Application.objects.filter(provider__user=user)

    def perform_create(self, serializer):
        from apps.users.models import User, ProviderProfile
        if self.request.user.user_type != User.UserType.PROVIDER:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("Only providers can create applications.")
            
        provider, _ = ProviderProfile.objects.get_or_create(user=self.request.user)
        serializer.save(provider=provider, status=Application.AppStatus.DRAFT)

    @action(detail=True, methods=['patch'])
    def submit(self, request, pk=None):
        app = self.get_object()
        if app.status != Application.AppStatus.DRAFT:
            return Response({'detail': 'Application is already submitted.'}, status=status.HTTP_400_BAD_REQUEST)
        
        app.status = Application.AppStatus.SUBMITTED
        app.submitted_at = timezone.now()
        app.save()

        StatusHistory.objects.create(
            application=app,
            old_status=Application.AppStatus.DRAFT,
            new_status=Application.AppStatus.SUBMITTED,
            changed_by=request.user,
            notes='Application submitted by provider.'
        )
        return Response(self.get_serializer(app).data)

    @action(detail=False, methods=['patch'], url_path='bulk-assign')
    def bulk_assign(self, request):
        if not request.user.is_admin_role():
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        
        application_ids = request.data.get('application_ids', [])
        user_id = request.data.get('user_id')
        
        if not application_ids or user_id is None:
            return Response({'detail': 'Missing application_ids or user_id.'}, status=status.HTTP_400_BAD_REQUEST)
            
        updated_count = Application.objects.filter(id__in=application_ids).update(assigned_to_id=user_id)
        
        return Response({'detail': f'Successfully assigned {updated_count} applications.'})

    @action(detail=True, methods=['patch'], url_path='review-status')
    def review_status_update(self, request, pk=None):
        if not request.user.is_admin_role():
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
            
        app = self.get_object()
        new_status = request.data.get('status')
        notes = request.data.get('notes', '')
        
        if not new_status:
            return Response({'detail': 'Status is required.'}, status=status.HTTP_400_BAD_REQUEST)

        # Validation: If status is APPROVED, ensure all documents are also APPROVED
        if new_status == Application.AppStatus.APPROVED:
            unverified_docs = app.documents.exclude(verification_status='approved').count()
            if unverified_docs > 0:
                return Response(
                    {'detail': f'Cannot approve application. {unverified_docs} documents are not yet approved.'}, 
                    status=status.HTTP_400_BAD_REQUEST
                )

        old_status = app.status
        app.status = new_status
        if new_status == Application.AppStatus.APPROVED:
            app.updated_at = timezone.now() # and other logic if needed
        app.save()
        
        StatusHistory.objects.create(
            application=app,
            old_status=old_status,
            new_status=new_status,
            changed_by=request.user,
            notes=notes
        )
        
        # Audit Log
        log_event(
            user=request.user,
            action='status_change',
            resource_type='Application',
            resource_id=str(app.id),
            changes={'old': old_status, 'new': new_status},
            request=request
        )

        # Notification for provider
        from apps.notifications.models import Notification
        Notification.objects.create(
            recipient=app.provider.user,
            title=f"Application Status Updated: {app.get_status_display()}",
            message=f"Your application {app.tracking_id} is now in {app.get_status_display()} state. Notes: {notes}",
            application=app
        )
        return Response(self.get_serializer(app).data)

    @action(detail=True, methods=['get'], url_path='export/pdf')
    def download_report(self, request, pk=None):
        app = self.get_object()
        
        # Security check: only admins or the provider who owns the app
        if not request.user.is_admin_role() and app.provider.user != request.user:
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
            
        generator = BoardReportGenerator(app)
        pdf_content = generator.generate()
        
        # Audit Log
        log_event(
            user=request.user,
            action='data_export',
            resource_type='Application',
            resource_id=str(app.id),
            changes={'format': 'PDF', 'type': 'Board Report'},
            request=request
        )
        
        response = HttpResponse(pdf_content, content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="Board_Report_{app.tracking_id}.pdf"'
        return response

    @action(detail=False, methods=['get'], url_path='export/csv')
    def export_csv(self, request):
        if not request.user.is_admin_role():
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
            
        # Respect filters from the queryset
        queryset = self.filter_queryset(self.get_queryset())
        
        # Audit Log
        log_event(
            user=request.user,
            action='data_export',
            resource_type='Application',
            resource_id='batch',
            changes={'format': 'CSV', 'count': queryset.count()},
            request=request
        )
        
        return QueueCSVExporter.export(queryset)

from rest_framework import generics
from django.db.models import Count, Avg, F

class AdminDashboardStatsView(generics.GenericAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        if not request.user.is_admin_role():
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        
        now = timezone.now()
        start_of_month = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        
        # Total apps (non-draft)
        total_apps = Application.objects.exclude(status=Application.AppStatus.DRAFT).count()
        
        # Pending review (Submitted or In Review)
        pending_review = Application.objects.filter(
            status__in=[Application.AppStatus.SUBMITTED, Application.AppStatus.IN_REVIEW]
        ).count()
        
        # Approved this month
        approved_month = Application.objects.filter(
            status=Application.AppStatus.APPROVED,
            updated_at__gte=start_of_month
        ).count()
        
        # Avg. process time (days) for approved apps
        avg_time_data = Application.objects.filter(
            status=Application.AppStatus.APPROVED,
            submitted_at__isnull=False
        ).annotate(
            duration=F('updated_at') - F('submitted_at')
        ).aggregate(avg_duration=Avg('duration'))
        
        avg_days = 0
        if avg_time_data['avg_duration']:
            avg_days = round(avg_time_data['avg_duration'].total_seconds() / 86400, 1)

        return Response({
            'total_apps': {'value': total_apps, 'trend': '↑ 12 this week'}, # Trend mockup for now
            'pending_review': {'value': pending_review, 'trend': 'Needs attention'},
            'approved_month': {'value': approved_month, 'trend': '↑ 8% vs last'},
            'avg_process_time': {'value': f'{avg_days}d', 'trend': 'Target: <7 days'}
        })
