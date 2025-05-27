"""
URL configuration for alumni_management project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.1/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path, include
from alumni_app.api_urls import urlpatterns as api_urls
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from usermanagement.views import RegisterView
from frontend_app_23758001.views import index as spa_index
from alumni_app.api_urls import urlpatterns as api_urls


urlpatterns = [
    path('admin/', admin.site.urls),

    # Routing modul utama
    path('', include('alumni_app.urls')),
    path('api/', include('alumni_app.api_urls')),  # ✅ tambahkan ini
    path('spa/', include('frontend_app_23758001.urls')),
    # Routing login/register/logout custom
    #path('auth/', include('usermanagement.urls')),
    #path('', include('usermanagement.urls')),


    # Modul lain jika ada
    #path('dashboard/', include('dashboard.urls')),
    #path('about/', include('about.urls')),
    #path('contacts/', include('contacts.urls')),
    #path('api/', include('usermanagement.urls')),
    #path('api/', include('alumni_app.api_urls')),
    # path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'), 
    
    #API
    path('api/', include(api_urls)),
    path('api/token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/register/', RegisterView.as_view(), name='register'),
]
