import os
import django
from django.conf import settings

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
os.environ.setdefault('DATABASE_URL', 'sqlite:///db.sqlite3') # Placeholder, settings will use env var if set
django.setup()

from apps.users.models import User

print("Checking Users...")
try:
    users = User.objects.all()
    print(f"Found {users.count()} users.")
    for u in users:
        print(f"User: {u.email}, Type: {u.user_type}, First: {u.first_name}, Last: {u.last_name}")
except Exception as e:
    print(f"Error: {e}")
