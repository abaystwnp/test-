from rest_framework import serializers
from django.contrib.auth import get_user_model
from alumni_app.models import Alumni

User = get_user_model()


class AlumniSerializer(serializers.ModelSerializer):
    class Meta:
        model = Alumni
        fields = '__all__'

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

        alumni_data = {
            'graduation_year': validated_data.pop('graduation_year'),
            'major': validated_data.pop('major'),
            'job_position': validated_data.pop('job_position'),
            'company': validated_data.pop('company'),
            'phone_number': validated_data.get('phone_number', ''),
            'linkedin': validated_data.get('linkedin', ''),
            'status_kerja': validated_data.get('status_kerja', False),
        }

        user = User(
            username=validated_data['username'],
            email=validated_data['email'],
            is_member=True,
            is_admin=False
        )
        user.set_password(password)
        user.save()

        Alumni.objects.create(user=user, **alumni_data)
        return user

    def to_representation(self, instance):
        return {
            "user": UserSerializer(instance).data,
            "alumni": AlumniRegistrationSerializer(instance.alumni_profile).data
        }
