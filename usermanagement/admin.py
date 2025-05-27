# usermanagement/admin.py
from alumni_app.models import Alumni  # ✅ Ini benar
from .models import User
from django.contrib import admin

admin.site.register(Alumni)
