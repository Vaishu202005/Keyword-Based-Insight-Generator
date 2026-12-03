from django.contrib.auth.models import User
from django.contrib.auth import authenticate

from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import (
    AllowAny,
    IsAuthenticated
)

from rest_framework_simplejwt.tokens import RefreshToken

from .serializers import RegisterSerializer
from scraper.models import SearchHistory
from django.db.models import Count


# ==================================
# REGISTER
# ==================================

class RegisterView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(
                {"message": "User Registered Successfully"},
                status=status.HTTP_201_CREATED
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ==================================
# LOGIN
# ==================================

class LoginView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):
        username = request.data.get("username")
        password = request.data.get("password")
        user = authenticate(username=username, password=password)

        if user:
            refresh = RefreshToken.for_user(user)
            return Response({
                "refresh": str(refresh),
                "access": str(refresh.access_token),
                "username": user.username,
                "email": user.email
            })

        return Response(
            {"error": "Invalid Username or Password"},
            status=status.HTTP_401_UNAUTHORIZED
        )


# ==================================
# PROFILE
# ==================================

class ProfileView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        searches = SearchHistory.objects.filter(user=user)
        total_searches = searches.count()

        model_counts = (
            searches.values("model_used")
            .annotate(count=Count("id"))
            .order_by("-count")
        )
        favorite_model = model_counts[0]["model_used"] if model_counts else "Gemini"

        return Response({
            "username": user.username,
            "email": user.email,
            "joined": user.date_joined.strftime("%d %B %Y"),
            "total_searches": total_searches,
            "reports": total_searches,
            "favorite_model": favorite_model,
            "bio": user.first_name or "AI Enthusiast & Web Insight Explorer",
            "profile_image": "https://cdn-icons-png.flaticon.com/512/149/149071.png"
        })

    def put(self, request):
        """Update profile — supports username, email, bio."""
        user = request.user
        username = request.data.get("username")
        email = request.data.get("email")
        bio = request.data.get("bio")

        if username:
            # Check if username already taken
            if User.objects.filter(username=username).exclude(id=user.id).exists():
                return Response(
                    {"error": "Username already taken"},
                    status=status.HTTP_400_BAD_REQUEST
                )
            user.username = username

        if email:
            user.email = email

        if bio is not None:
            user.first_name = bio  # Store bio in first_name field

        user.save()

        # Update localStorage username via response
        return Response({
            "message": "Profile Updated Successfully",
            "username": user.username,
            "email": user.email,
            "bio": user.first_name or "AI Enthusiast & Web Insight Explorer",
        })


# ==================================
# SETTINGS
# ==================================

class SettingsView(APIView):

    permission_classes = [IsAuthenticated]

    def put(self, request):
        user = request.user
        email = request.data.get("email")
        password = request.data.get("password")

        if email:
            user.email = email
        if password:
            user.set_password(password)

        user.save()

        return Response({
            "message": "Settings Updated Successfully"
        })
