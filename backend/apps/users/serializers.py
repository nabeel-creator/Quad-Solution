import re
from django.contrib.auth import authenticate
from rest_framework import serializers
from rest_framework_simplejwt.tokens import RefreshToken
from .models import User


def validate_password_strength(password):
    if len(password) < 12:
        raise serializers.ValidationError('Password must be at least 12 characters.')
    if not re.search(r'[A-Z]', password):
        raise serializers.ValidationError('Password must contain at least one uppercase letter.')
    if not re.search(r'[a-z]', password):
        raise serializers.ValidationError('Password must contain at least one lowercase letter.')
    if not re.search(r'\d', password):
        raise serializers.ValidationError('Password must contain at least one number.')
    if not re.search(r'[!@#$%^&*(),.?":{}|<>]', password):
        raise serializers.ValidationError('Password must contain at least one special character.')
    return password


class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    confirm_password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ('email', 'first_name', 'last_name', 'user_type', 'password', 'confirm_password')

    def validate_password(self, value):
        return validate_password_strength(value)

    def validate_user_type(self, value):
        allowed = [User.UserType.PROVIDER, User.UserType.CLINIC_ADMIN]
        if value not in allowed:
            raise serializers.ValidationError('Self-registration is only available for Providers and Clinic Admins.')
        return value

    def validate(self, attrs):
        if attrs.get('password') != attrs.get('confirm_password'):
            raise serializers.ValidationError({'confirm_password': 'Passwords do not match.'})
        return attrs

    def create(self, validated_data):
        validated_data.pop('confirm_password')
        return User.objects.create_user(**validated_data)


class UserLoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        user = authenticate(username=attrs['email'], password=attrs['password'])
        if not user:
            raise serializers.ValidationError('Invalid email or password.')
        if not user.is_active:
            raise serializers.ValidationError('This account has been deactivated.')
        attrs['user'] = user
        return attrs


class UserProfileSerializer(serializers.ModelSerializer):
    full_name = serializers.ReadOnlyField()

    class Meta:
        model = User
        fields = ('id', 'email', 'first_name', 'last_name', 'full_name', 'user_type', 'is_verified', 'is_active', 'created_at')
        read_only_fields = ('id', 'email', 'user_type', 'is_verified', 'created_at')

from .models import ProviderProfile, StateLicense, Education

class StateLicenseSerializer(serializers.ModelSerializer):
    class Meta:
        model = StateLicense
        fields = ('id', 'state', 'license_number', 'issue_date', 'expiration_date', 'is_active')

class EducationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Education
        fields = ('id', 'institution_name', 'degree_type', 'graduation_year')

class ProviderProfileSerializer(serializers.ModelSerializer):
    licenses = StateLicenseSerializer(many=True, required=False)
    education = EducationSerializer(many=True, required=False)
    first_name = serializers.CharField(source='user.first_name', read_only=True)
    last_name = serializers.CharField(source='user.last_name', read_only=True)
    email = serializers.EmailField(source='user.email', read_only=True)
    full_name = serializers.CharField(source='user.full_name', read_only=True)

    class Meta:
        model = ProviderProfile
        fields = (
            'first_name', 'last_name', 'email', 'full_name',
            'npi_number', 'caqh_id', 'specialty', 'sub_specialty', 
            'board_certified', 'ssn', 'primary_practice_name', 
            'primary_practice_address', 'licenses', 'education'
        )
    
    def update(self, instance, validated_data):
        licenses_data = validated_data.pop('licenses', None)
        education_data = validated_data.pop('education', None)

        # Update base profile fields
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        # Update nested licenses if provided
        if licenses_data is not None:
            instance.licenses.all().delete()
            for lic_data in licenses_data:
                StateLicense.objects.create(provider=instance, **lic_data)

        # Update nested education if provided
        if education_data is not None:
            instance.education.all().delete()
            for edu_data in education_data:
                Education.objects.create(provider=instance, **edu_data)

        return instance
