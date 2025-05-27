from django.urls import path, include
from .views import dashboard_view
from .views_api import AlumniByYearAPIView

urlpatterns = [
    path('dashboard/', dashboard_view, name='dashboard'),
    path('api/dashboard/by-year', AlumniByYearAPIView.as_view(), name='apiview_alumni_by_year'),
    path('api/', include('usermanagement.urls')), 
]
