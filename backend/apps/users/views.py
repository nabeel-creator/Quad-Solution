from rest_framework import generics, status, permissions, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.decorators import action
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import TokenError

from .models import User, ProviderProfile
from .serializers import (
    UserRegistrationSerializer, UserLoginSerializer, 
    UserProfileSerializer, ProviderProfileSerializer
)
from apps.audit.utils import log_event

def get_tokens_for_user(user):
    refresh = RefreshToken.for_user(user)
    return {
        'refresh': str(refresh),
        'access': str(refresh.access_token),
    }

class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = UserRegistrationSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            return Response(
                {
                    'success': True,
                    'message': 'Registration successful. Please check your email to verify your account.',
                    'data': UserProfileSerializer(user).data,
                },
                status=status.HTTP_201_CREATED,
            )
        return Response({'success': False, 'errors': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)

class LoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = UserLoginSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.validated_data['user']
            tokens = get_tokens_for_user(user)
            
            # Audit log
            log_event(user, 'login', 'User', str(user.id), request=request)
            
            return Response(
                {
                    'success': True,
                    'data': {
                        'user': UserProfileSerializer(user).data,
                        'tokens': tokens,
                    },
                },
                status=status.HTTP_200_OK,
            )
        return Response({'success': False, 'errors': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)

class LogoutView(APIView):
    def post(self, request):
        try:
            refresh_token = request.data.get('refresh')
            token = RefreshToken(refresh_token)
            token.blacklist()
            
            # Audit log
            log_event(request.user, 'logout', 'User', str(request.user.id), request=request)
            
            return Response({'success': True, 'message': 'Logged out successfully.'}, status=status.HTTP_200_OK)
        except TokenError:
            return Response({'success': False, 'message': 'Invalid token.'}, status=status.HTTP_400_BAD_REQUEST)

class MeView(generics.RetrieveUpdateAPIView):
    serializer_class = UserProfileSerializer

    def get_object(self):
        return self.request.user

class ProviderProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = ProviderProfileSerializer

    def get_object(self):
        user = self.request.user
        if user.user_type == User.UserType.PROVIDER:
            profile, _ = ProviderProfile.objects.get_or_create(user=user)
            return profile
        else:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("Only providers can access provider profiles.")

class DashboardStatsView(APIView):
    def get(self, request):
        return Response({
            'success': True,
            'data': {
                'active_apps': {'value': 0, 'trend': 'all time'},
                'approved': {'value': 0, 'trend': 'all time'},
                'docs_expiring': {'value': 0, 'trend': 'within 30 days'},
                'unread_messages': {'value': 0, 'trend': 'unread'}
            }
        }, status=status.HTTP_200_OK)

class AdminUserViewSet(viewsets.ModelViewSet):
    serializer_class = UserProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if not self.request.user.is_admin_role():
            return User.objects.none()
        return User.objects.all()

    @action(detail=True, methods=['post'], url_path='toggle-active')
    def toggle_active(self, request, pk=None):
        if not request.user.user_type == User.UserType.SYSTEM_ADMIN:
             return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        
        user = self.get_object()
        user.is_active = not user.is_active
        user.save()
        
        log_event(
            user=request.user,
            action='user_toggle',
            resource_type='User',
            resource_id=str(user.id),
            changes={'is_active': user.is_active},
            request=request
        )
        
        return Response(self.get_serializer(user).data)
