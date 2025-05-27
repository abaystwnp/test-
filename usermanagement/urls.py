from django.urls import path
from .views import (
    register, 
    user_login, 
    user_logout, 
    AlumniRegistrationView, 
    api_dashboard, 
    UserAlumniRegisterView
)

urlpatterns = [
    # Traditional Django views (web form)
    #path('register/', register, name='register'),
    #path('login/', user_login, name='login'),
    #path('logout/', user_logout, name='logout'),
    
    # REST API endpoints
    path('api/register-alumni/', AlumniRegistrationView.as_view(), name='api-register-alumni'),  # alumni only
    path('api/dashboard/', api_dashboard, name='api-dashboard'),  # protected dashboard
    path('api/register-full/', UserAlumniRegisterView.as_view(), name='api-register-full'),  # user + alumni registration
]
