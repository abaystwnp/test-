from rest_framework import serializers
from django.contrib.auth import get_user_model
from alumni_app.models import Alumni

User = get_user_model()

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    password2 = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'password2']

    def validate(self, attrs):
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({"password": "Passwords must match."})
        return attrs

    def create(self, validated_data):
        validated_data.pop('password2')
        user = User(username=validated_data['username'], email=validated_data['email'])
        user.set_password(validated_data['password'])
        user.save()
        return user

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email']

class AlumniRegistrationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Alumni
        fields = [
            'graduation_year', 'major', 'job_position', 'company',
            'phone_number', 'linkedin', 'status_kerja'
        ]

class UserAlumniRegistrationSerializer(serializers.Serializer):
    username = serializers.CharField()
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)
    password2 = serializers.CharField(write_only=True)

    graduation_year = serializers.IntegerField()
    major = serializers.CharField()
    job_position = serializers.CharField()
    company = serializers.CharField()
    phone_number = serializers.CharField(allow_blank=True, required=False)
    linkedin = serializers.URLField(allow_blank=True, required=False)
    status_kerja = serializers.BooleanField(default=False)

    def validate(self, attrs):
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({"password": "Password fields didn't match."})
        return attrs

    def create(self, validated_data):
        password = validated_data.pop('password')
        validated_data.pop('password2')

        # Simpan data alumni
        alumni_data = {
            'graduation_year': validated_data.pop('graduation_year'),
            'major': validated_data.pop('major'),
            'job_position': validated_data.pop('job_position'),
            'company': validated_data.pop('company'),
            'phone_number': validated_data.get('phone_number', ''),
            'linkedin': validated_data.get('linkedin', ''),
            'status_kerja': validated_data.get('status_kerja', False),
        }

        # Buat user
        user = User(
            username=validated_data['username'],
            email=validated_data['email']
        )
        user.set_password(password)
        user.save()

        # Buat profil alumni
        Alumni.objects.create(user=user, **alumni_data)

        return user  # ✅ Kembalikan hanya user instance

    def to_representation(self, instance):
        # instance adalah User
        return {
            'user': UserSerializer(instance).data,
            'alumni': AlumniRegistrationSerializer(instance.alumni_profile).data
        }
