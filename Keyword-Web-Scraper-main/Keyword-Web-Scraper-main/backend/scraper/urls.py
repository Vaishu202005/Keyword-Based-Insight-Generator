from django.urls import path

from .views import (
    SearchKeywordView,
    SearchHistoryView,
    DeleteHistoryView,
    DashboardView
)


urlpatterns = [

    path(
        'search/',
        SearchKeywordView.as_view(),
        name='search'
    ),

    path(
        'history/',
        SearchHistoryView.as_view(),
        name='history'
    ),

    path(
        'history/<int:pk>/',
        DeleteHistoryView.as_view(),
        name='delete-history'
    ),
    
    path(
        "dashboard/",
        DashboardView.as_view()
    ),

]