from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models


class UserManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError('Email is required')
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('user_type', User.UserType.SYSTEM_ADMIN)
        extra_fields.setdefault('is_verified', True)
        return self.create_user(email, password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    class UserType(models.TextChoices):
        PROVIDER = 'provider', 'Healthcare Provider'
        CLINIC_ADMIN = 'clinic_admin', 'Clinic Admin'
        CREDENTIALING_SPECIALIST = 'credentialing_specialist', 'Credentialing Specialist'
        SYSTEM_ADMIN = 'system_admin', 'System Admin'
        READ_ONLY_AUDITOR = 'read_only_auditor', 'Read-Only Auditor'

    email = models.EmailField(unique=True)
    first_name = models.CharField(max_length=150)
    last_name = models.CharField(max_length=150)
    user_type = models.CharField(max_length=30, choices=UserType.choices, default=UserType.PROVIDER)
    is_active = models.BooleanField(default=True)
    is_verified = models.BooleanField(default=False)
    is_staff = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    objects = UserManager()

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['first_name', 'last_name']

    class Meta:
        db_table = 'users'
        ordering = ['-created_at']

    def __str__(self):
        return self.email

    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}".strip()

    def is_admin_role(self):
        return self.user_type in [
            self.UserType.CREDENTIALING_SPECIALIST,
            self.UserType.SYSTEM_ADMIN,
            self.UserType.READ_ONLY_AUDITOR,
            self.UserType.CLINIC_ADMIN,
        ]

class ProviderProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='provider_profile')
    npi_number = models.CharField(max_length=10, unique=True, blank=True, null=True, verbose_name="NPI Number")
    caqh_id = models.CharField(max_length=50, blank=True, verbose_name="CAQH ID")
    specialty = models.CharField(max_length=100, blank=True)
    sub_specialty = models.CharField(max_length=100, blank=True)
    board_certified = models.BooleanField(default=False)
    ssn = models.CharField(max_length=11, blank=True) # Could be encrypted in a real prod env
    
    # Practice information (simplified)
    primary_practice_name = models.CharField(max_length=200, blank=True)
    primary_practice_address = models.TextField(blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'provider_profiles'

    def __str__(self):
        return f"Profile for {self.user.email}"

class StateLicense(models.Model):
    provider = models.ForeignKey(ProviderProfile, on_delete=models.CASCADE, related_name='licenses')
    state = models.CharField(max_length=2)
    license_number = models.CharField(max_length=100)
    issue_date = models.DateField(blank=True, null=True)
    expiration_date = models.DateField(blank=True, null=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = 'state_licenses'
        unique_together = ('provider', 'state', 'license_number')

    def __str__(self):
        return f"{self.state} License for {self.provider.user.email}"

class Education(models.Model):
    provider = models.ForeignKey(ProviderProfile, on_delete=models.CASCADE, related_name='education')
    institution_name = models.CharField(max_length=255)
    degree_type = models.CharField(max_length=50) # MD, DO, NP, etc.
    graduation_year = models.IntegerField(blank=True, null=True)

    class Meta:
        db_table = 'education'
        verbose_name_plural = 'Education'

    def __str__(self):
        return f"{self.degree_type} from {self.institution_name} for {self.provider.user.email}"
