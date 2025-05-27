from django.shortcuts import render, redirect
from django.contrib.auth import login, logout, authenticate
from django.contrib import messages
from rest_framework import generics, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from .serializers import UserSerializer, RegisterSerializer, AlumniRegistrationSerializer, UserAlumniRegistrationSerializer
from alumni_app.models import Alumni

User = get_user_model()

class UserAlumniRegisterView(generics.CreateAPIView):
    serializer_class = UserAlumniRegistrationSerializer
    permission_classes = [permissions.AllowAny]
    
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        obj = serializer.save()
        return Response(self.get_serializer(obj).data)

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = (permissions.AllowAny,)
    serializer_class = RegisterSerializer

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response({
            "user": UserSerializer(user, context=self.get_serializer_context()).data,
            "message": "User registered successfully",
        })

class AlumniRegistrationView(generics.CreateAPIView):
    queryset = Alumni.objects.all()
    permission_classes = (permissions.AllowAny,)
    serializer_class = AlumniRegistrationSerializer

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_dashboard(request):
    return Response({"message": f"Welcome to the dashboard, {request.user.username}!"})

def register(request):
    if request.method == 'POST':
        form = UserRegisterForm(request.POST)
        if form.is_valid():
            user = form.save(commit=False)
            password = form.cleaned_data['password1']
            user.set_password(password)
            user.is_member = True
            user.save()

            login(request, user)
            messages.success(request, "Registrasi berhasil! Silakan lengkapi profil alumni Anda.")
            return redirect('add_alumni')
        else:
            messages.error(request, "Registrasi gagal. Silakan periksa kembali.")
    else:
        form = UserRegisterForm()
    
    return render(request, 'usermanagement/register.html', {'form': form})

def user_login(request):
    if request.method == 'POST':
        username = request.POST.get('username')
        password = request.POST.get('password')
        user = authenticate(request, username=username, password=password)
        if user is not None:
            login(request, user)
            if user.is_admin:
                return redirect('dashboard')
            else:
                return redirect('alumni_profile')
        else:
            messages.error(request, "Login gagal. Username atau password salah.")
    
    return render(request, 'usermanagement/login.html')

def user_logout(request):
    logout(request)
    messages.success(request, "Anda berhasil logout.")
    return redirect('login')
