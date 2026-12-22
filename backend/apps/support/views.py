from rest_framework.views import APIView
from rest_framework.permissions import AllowAny
from rest_framework import status
from drf_spectacular.utils import extend_schema
from common.responses import success_response
from .serializers import SupportTicketSerializer, ChatbotRequestSerializer
from .services import generate_chatbot_reply


class PublicContactView(APIView):
    permission_classes = [AllowAny]

    @extend_schema(request=SupportTicketSerializer)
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


class CustomerChatbotView(APIView):
    permission_classes = [AllowAny]

    @extend_schema(request=ChatbotRequestSerializer)
    def post(self, request):
        serializer = ChatbotRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        payload = generate_chatbot_reply(
            serializer.validated_data['message'],
            user=request.user if request.user.is_authenticated else None,
        )
        return success_response(data=payload, message='Chatbot reply generated.')
