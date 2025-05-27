from django.urls import path
from . import views

app_name = 'frontend_app_23758001'

urlpatterns = [
    path('', views.index, name='index'),
]