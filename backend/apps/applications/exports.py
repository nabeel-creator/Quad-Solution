import csv
from django.http import HttpResponse

class QueueCSVExporter:
    @staticmethod
    def export(queryset):
        response = HttpResponse(content_type='text/csv')
        response['Content-Disposition'] = 'attachment; filename="application_queue_export.csv"'
        
        writer = csv.writer(response)
        # Header
        writer.writerow([
            'Tracking ID', 'Provider Name', 'NPI', 'Specialty', 
            'App Type', 'Status', 'Submitted At', 'Assigned To'
        ])
        
        for app in queryset:
            writer.writerow([
                app.tracking_id,
                app.provider.user.full_name,
                app.provider.npi_number or '-',
                app.provider.specialty or '-',
                app.get_application_type_display(),
                app.get_status_display(),
                app.submitted_at.strftime('%Y-%m-%d') if app.submitted_at else '-',
                app.assigned_to.full_name if app.assigned_to else 'Unassigned'
            ])
            
        return response
