from rest_framework.views import APIView
from rest_framework.permissions import AllowAny
from rest_framework import status
from common.permissions import IsCustomer, IsRestaurant
from common.responses import success_response, error_response
from .models import Review
from .serializers import ReviewSerializer
from .services import submit_customer_review


class CustomerReviewListCreateView(APIView):
    permission_classes = [IsCustomer]

    def post(self, request):
        serializer = ReviewSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        review, err = submit_customer_review(request.user.customer_profile, serializer.validated_data)
        if err:
            return error_response(message=err, status_code=status.HTTP_400_BAD_REQUEST)
        return success_response(data=ReviewSerializer(review).data, message='Review submitted.', status_code=status.HTTP_201_CREATED)


class MyReviewListView(APIView):
    permission_classes = [IsCustomer]

    def get(self, request):
        reviews = Review.objects.filter(customer=request.user.customer_profile)
        return success_response(data=ReviewSerializer(reviews, many=True).data)


class RestaurantReviewListView(APIView):
    def get_permissions(self):
        if self.kwargs.get('restaurant_id') == 'me':
            return [IsRestaurant()]
        return [AllowAny()]

    def get(self, request, restaurant_id):
        if restaurant_id == 'me':
            restaurant = request.user.restaurant_profile.restaurant
            qs = Review.objects.filter(restaurant=restaurant, is_visible=True)
        else:
            qs = Review.objects.filter(restaurant_id=restaurant_id, is_visible=True)
        return success_response(data=ReviewSerializer(qs, many=True).data)
