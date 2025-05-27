from django.db import models
from django.contrib.auth.models import AbstractUser
from django.conf import settings
from django.utils import timezone

# ✅ Model User Custom (untuk AUTH_USER_MODEL)
class User(AbstractUser):
    is_admin = models.BooleanField(default=False)
    is_member = models.BooleanField(default=False)

    def __str__(self):
        return self.username