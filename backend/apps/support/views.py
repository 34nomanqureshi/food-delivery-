from rest_framework.views import APIView
from rest_framework.permissions import AllowAny
from rest_framework import status
from common.responses import success_response
from .serializers import SupportTicketSerializer


class PublicContactView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = SupportTicketSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = request.user if request.user.is_authenticated else None
        ticket = serializer.save(user=user)
        return success_response(
            data=SupportTicketSerializer(ticket).data,
            message='Support inquiry submitted.',
            status_code=status.HTTP_201_CREATED,
        )
