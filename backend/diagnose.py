import os
import django
from django.conf import settings

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
os.environ.setdefault('DATABASE_URL', 'sqlite:///db.sqlite3')
django.setup()

from apps.applications.models import Application
from apps.applications.serializers import ApplicationSerializer

print("Checking Applications...")
try:
    apps = Application.objects.all()
    print(f"Found {apps.count()} applications.")
    if apps.exists():
        app = apps.first()
        print(f"First app: {app.tracking_id}, status: {app.status}, type: {app.application_type}")
        data = ApplicationSerializer(app).data
        print("Serializer data success!")
    else:
        print("No applications found in DB.")
except Exception as e:
    print(f"Error: {e}")

from apps.users.models import ProviderProfile
from apps.users.serializers import ProviderProfileSerializer

print("\nChecking Profiles...")
try:
    profiles = ProviderProfile.objects.all()
    print(f"Found {profiles.count()} profiles.")
    if profiles.exists():
        profile = profiles.first()
        print(f"First profile user: {profile.user.email}")
        data = ProviderProfileSerializer(profile).data
        print(f"Serializer data: {data.get('first_name')}, {data.get('last_name')}, {data.get('email')}")
    else:
        print("No profiles found.")
except Exception as e:
    print(f"Error: {e}")
