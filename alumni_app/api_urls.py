# alumni_app/api_urls.py
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views_drf import AlumniViewSet

router = DefaultRouter()
router.register(r'alumni', AlumniViewSet, basename='alumni')

urlpatterns = [
    path('', include(router.urls)),
]