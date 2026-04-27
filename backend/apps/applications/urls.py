from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ApplicationViewSet, AdminDashboardStatsView

router = DefaultRouter()
router.register(r'applications', ApplicationViewSet, basename='application')

urlpatterns = [
    path('admin/stats/', AdminDashboardStatsView.as_view(), name='admin-stats'),
    path('', include(router.urls)),
]
