from django.contrib import admin
from django.urls import path, include

from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView
)

urlpatterns = [

    path(
        'admin/',
        admin.site.urls
    ),

    path(
        'api/',
        include('accounts.urls')
    ),

    path(
        'api/',
        include('scraper.urls')
    ),

    path(
        'api/login/',
        TokenObtainPairView.as_view(),
        name='login'
    ),

    path(
        'api/token/refresh/',
        TokenRefreshView.as_view(),
        name='refresh'
    ),
]