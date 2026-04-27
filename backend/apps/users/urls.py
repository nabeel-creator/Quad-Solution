from django.urls import path, include
from rest_framework_simplejwt.views import TokenRefreshView
from rest_framework.routers import DefaultRouter
from .views import RegisterView, LoginView, LogoutView, MeView, ProviderProfileView, DashboardStatsView, AdminUserViewSet

router = DefaultRouter()
router.register(r'admin/users', AdminUserViewSet, basename='admin-user')

urlpatterns = [
    path('auth/register', RegisterView.as_view(), name='auth-register'),
    path('auth/login', LoginView.as_view(), name='auth-login'),
    path('auth/refresh', TokenRefreshView.as_view(), name='auth-refresh'),
    path('auth/logout', LogoutView.as_view(), name='auth-logout'),
    path('users/me', MeView.as_view(), name='user-me'),
    path('users/profile', ProviderProfileView.as_view(), name='provider-profile'),
    path('users/dashboard-stats', DashboardStatsView.as_view(), name='dashboard-stats'),
    path('', include(router.urls)),
]
