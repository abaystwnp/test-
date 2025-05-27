from rest_framework import viewsets, permissions
from .models import Alumni
from .serializers import AlumniSerializer
from .permissions import IsOwnerOrReadOnly, IsAdmin

class AlumniViewSet(viewsets.ModelViewSet):
    queryset = Alumni.objects.all()
    serializer_class = AlumniSerializer
    
    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [permissions.IsAuthenticated()]  # Only authenticated users can see list/details
        elif self.action == 'destroy':
            return [permissions.IsAuthenticated(), IsAdmin()]  # Only admins can delete
        elif self.action in ['update', 'partial_update']:
            return [permissions.IsAuthenticated(), IsOwnerOrReadOnly()]  # Owner can edit
        elif self.action == 'create':
            return [permissions.IsAuthenticated(), IsAdmin()]  # Only admins can create
        return [permissions.IsAuthenticated()]
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)