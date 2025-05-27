from django.urls import path, include
from . import views_api
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from usermanagement.views import RegisterView
from alumni_app.api_urls import urlpatterns as api_urls
from frontend_app_23758001.views import index as spa_index  # Ganti nama app jika berbeda
from .views import register_view, current_user_view

urlpatterns = [
    # SPA - Single Page Application Entry Point
    path('', spa_index, name='spa'),

    # ================================
    # ❌ DINONAKTIFKAN SEMENTARA
    # Karena tidak sesuai dengan arsitektur SPA
    # ================================

    # # Halaman Statis
    # path('', home, name='home'),
    # path('about/', about, name='about'),
    # path('contacts/', contacts, name='contacts'),

    # # Dashboard & Profile
    # path('dashboard/', dashboard, name='dashboard'),
    # path('profile/', alumni_profile, name='alumni_profile'),
    # path('profile/<int:pk>/', AlumniDetailView.as_view(), name='profile'),

    # # CRUD Alumni (untuk admin atau owner)
    # path('alumni/', AlumniListView.as_view(), name='list_alumni'),
    # path('alumni/add/', AlumniCreateView.as_view(), name='add_alumni'),
    # path('alumni/<int:pk>/', AlumniDetailView.as_view(), name='detail_alumni'),
    # path('alumni/<int:pk>/edit/', AlumniUpdateView.as_view(), name='update_alumni'),
    # path('alumni/<int:pk>/delete/', AlumniDeleteView.as_view(), name='delete_alumni'),

    # # JSON View (non-DRF, sebaiknya diganti API DRF)
    # path('alumni/<int:pk>/detail-json/', alumni_detail_json, name='alumni-detail-json'),
    # path('alumni/<int:pk>/detail/', alumni_detail_json, name='alumni-detail'),

    # ================================
    # ✅ ENDPOINT API (TETAP DIPAKAI)
    # ================================
    path('api/', include(api_urls)),
    path('api/token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/register/', RegisterView.as_view(), name='register'),
    #path('api/alumni/<int:pk>/', views_api.AlumniDetailView.as_view(), name='alumni-detail'),
    path('register/', register_view),
    path('current_user/', current_user_view),
]
