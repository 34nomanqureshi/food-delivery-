from django.urls import path
from .views import PublicContactView, CustomerChatbotView

urlpatterns = [
    path('contact/', PublicContactView.as_view(), name='public-contact'),
    path('chatbot/', CustomerChatbotView.as_view(), name='public-chatbot'),
]
