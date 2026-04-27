# Quad Solutions: Medical Credentialing Management System

A high-fidelity, enterprise-grade platform designed to streamline the medical credentialing and privileging lifecycle. Built for healthcare providers and credentialing specialists.

## Overview

The platform provides a dual-interface workspace:
1.  **Provider Portal**: A guided wizard-based environment for healthcare professionals to submit and manage their credentialing applications.
2.  **Specialist Dashboard**: A governance-focused workspace for administrators to review documents, verify qualifications, and manage platform security.

## Key Features

- **Dynamic Credentialing Wizard**: multi-step logic-based application submission.
- **Split-Screen Review Workspace**: Simultaneous document viewing and verification checklist for specialists.
- **Role-Based Branding**: Intelligent UI that shifts color palettes and navigation based on user roles (Admin Red vs. Provider Blue).
- **Governance & Audit**: Permanent, immutable logs of all security-sensitive actions (HIPAA-aligned design).
- **Real-Time Notifications**: Integrated alert system for application status updates and document rejections.
- **Board Exports**: One-click generation of boardroom-ready PDF Credentialing Summaries and CSV datasets.

## Technology Stack

- **Backend**: Python 3.13 + Django 4.2 + Django Rest Framework
- **Frontend**: React + Vite + Tailwind CSS + Lucide Icons
- **State Management**: Zustand (Frontend)
- **Database**: PostgreSQL (Production ready)
- **Reporting**: ReportLab (PDF Generation)

## Getting Started

### Prerequisites
- Python 3.13+
- Node.js 18+
- PostgreSQL

### Backend Setup
1. `cd backend`
2. `pip install -r requirements/base.txt`
3. `python manage.py migrate`
4. `python manage.py runserver`

### Frontend Setup
1. `cd frontend`
2. `npm install`
3. `npm run dev`

## Environment Variables
Refer to `.env.example` in the root directory for the required configuration keys including `SECRET_KEY`, `DATABASE_URL`, and `VITE_API_URL`.


