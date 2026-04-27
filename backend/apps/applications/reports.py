from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors
from io import BytesIO

class BoardReportGenerator:
    def __init__(self, application):
        self.app = application
        self.styles = getSampleStyleSheet()
        self.custom_styles()

    def custom_styles(self):
        self.title_style = ParagraphStyle(
            'ReportTitle',
            parent=self.styles['Heading1'],
            fontSize=18,
            spaceAfter=20,
            textColor=colors.HexColor('#1A1A1A')
        )
        self.section_style = ParagraphStyle(
            'SectionHeader',
            parent=self.styles['Heading2'],
            fontSize=12,
            spaceBefore=15,
            spaceAfter=10,
            textColor=colors.HexColor('#3B42C4'), # Accent color
            textTransform='uppercase'
        )
        self.label_style = ParagraphStyle(
            'Label',
            parent=self.styles['Normal'],
            fontSize=9,
            textColor=colors.grey,
            spaceAfter=2
        )
        self.value_style = ParagraphStyle(
            'Value',
            parent=self.styles['Normal'],
            fontSize=11,
            spaceAfter=10
        )

    def generate(self):
        buffer = BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=letter, rightMargin=50, leftMargin=50, topMargin=50, bottomMargin=50)
        elements = []

        # --- Header ---
        elements.append(Paragraph("Credentialing Board Report", self.title_style))
        elements.append(Paragraph(f"Application Tracking ID: {self.app.tracking_id}", self.styles['Normal']))
        elements.append(Paragraph(f"Generated on: {self.app.updated_at.strftime('%Y-%m-%d %H:%M')}", self.styles['Normal']))
        elements.append(Spacer(1, 20))

        # --- Section 1: Provider Profile ---
        elements.append(Paragraph("Provider Profile", self.section_style))
        profile = self.app.provider
        user = profile.user
        
        data = [
            ["Full Name:", f"{user.first_name} {user.last_name}"],
            ["NPI Number:", profile.npi_number or "-"],
            ["Specialty:", profile.specialty or "-"],
            ["CAQH ID:", profile.caqh_id or "-"],
            ["Board Certified:", "Yes" if profile.board_certified else "No"],
        ]
        
        t = Table(data, colWidths=[120, 300])
        t.setStyle(TableStyle([
            ('FONTNAME', (0,0), (0,-1), 'Helvetica-Bold'),
            ('FONTSIZE', (0,0), (-1,-1), 10),
            ('BOTTOMPADDING', (0,0), (-1,-1), 8),
            ('TEXTCOLOR', (0,0), (0,-1), colors.grey),
        ]))
        elements.append(t)
        elements.append(Spacer(1, 15))

        # --- Section 2: Verification Checklist ---
        elements.append(Paragraph("Verification Checklist", self.section_style))
        docs = self.app.documents.all()
        
        doc_data = [["Document Type", "File Name", "Status"]]
        for d in docs:
            doc_data.append([
                d.get_document_type_display(),
                d.file_name,
                d.get_verification_status_display()
            ])
            
        dt = Table(doc_data, colWidths=[150, 180, 90])
        dt.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#F8F9FA')),
            ('TEXTCOLOR', (0,0), (-1,0), colors.black),
            ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
            ('ALIGN', (0,0), (-1,-1), 'LEFT'),
            ('GRID', (0,0), (-1,-1), 0.5, colors.grey),
            ('FONTSIZE', (0,0), (-1,-1), 9),
            ('PADDING', (0,0), (-1,-1), 6),
        ]))
        elements.append(dt)
        elements.append(Spacer(1, 15))

        # --- Section 3: Decision History ---
        elements.append(Paragraph("Decision History", self.section_style))
        history = self.app.status_history.all()
        
        for item in history:
            text = f"<b>{item.new_status}</b> - {item.created_at.strftime('%Y-%m-%d')} by {item.changed_by.full_name if item.changed_by else 'System'}"
            elements.append(Paragraph(text, self.styles['Normal']))
            if item.notes:
                elements.append(Paragraph(f"Notes: <i>{item.notes}</i>", self.styles['Normal']))
            elements.append(Spacer(1, 8))

        # --- Footer ---
        elements.append(Spacer(1, 40))
        elements.append(Paragraph("--- End of Report &middot; Quad Solutions Proprietary ---", self.styles['Italic']))

        doc.build(elements)
        pdf = buffer.getvalue()
        buffer.close()
        return pdf
