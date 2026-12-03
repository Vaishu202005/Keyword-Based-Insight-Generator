import time
from django.db.models import Count, Sum
from django.db.models.functions import TruncDate
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .scraper_service import scrape_keyword
from .ai_service import generate_insights

from .models import SearchHistory
from .serializers import SearchHistorySerializer
from rest_framework import status


class SearchKeywordView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        keyword = request.data.get("keyword", "")
        model = request.data.get("model", "Gemini")

        start_time = time.time()

        # scrape_keyword now returns {"content": ..., "images": [...]}
        result = scrape_keyword(keyword)
        content = result.get("content", "") if isinstance(result, dict) else result
        images = result.get("images", []) if isinstance(result, dict) else []

        if content:
            summary = generate_insights(content, model)
        else:
            summary = (
                "No content found for this keyword. "
                "Try using more specific terms or a different phrasing. "
                "For example, try 'Chief Minister Tamil Nadu' instead of abbreviations."
            )

        elapsed = round(time.time() - start_time, 2)
        content_word_count = len(content.split()) if content else 0
        summary_word_count = len(summary.split()) if summary else 0

        SearchHistory.objects.create(
            user=request.user,
            keyword=keyword,
            summary=summary,
            scraped_content=content,
            model_used=model,
            word_count=content_word_count,
        )

        return Response({
            "keyword": keyword,
            "model": model,
            "summary": summary,
            "content": content,
            "images": images,
            "processing_time": elapsed,
            "content_word_count": content_word_count,
            "summary_word_count": summary_word_count,
        })


class SearchHistoryView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):
        data = SearchHistory.objects.filter(user=request.user)
        serializer = SearchHistorySerializer(data, many=True)
        return Response(serializer.data)


class DeleteHistoryView(APIView):

    permission_classes = [IsAuthenticated]

    def delete(self, request, pk):
        try:
            history = SearchHistory.objects.get(id=pk, user=request.user)
            history.delete()
            return Response(
                {"message": "Deleted Successfully"},
                status=status.HTTP_200_OK
            )
        except SearchHistory.DoesNotExist:
            return Response(
                {"error": "Report Not Found"},
                status=status.HTTP_404_NOT_FOUND
            )


class DashboardView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):
        searches = SearchHistory.objects.filter(user=request.user)
        total_searches = searches.count()
        total_keywords = searches.values("keyword").distinct().count()
        last_search = searches.first()

        chart_data = (
            searches
            .annotate(date=TruncDate("created_at"))
            .values("date")
            .annotate(count=Count("id"))
            .order_by("date")
        )

        model_usage = list(
            searches.values("model_used")
            .annotate(count=Count("id"))
            .order_by("-count")
        )

        top_keywords = list(
            searches.values("keyword")
            .annotate(count=Count("id"))
            .order_by("-count")[:5]
        )

        from django.utils import timezone
        today = timezone.now().date()
        today_count = searches.filter(created_at__date=today).count()

        total_words = searches.aggregate(total=Sum("word_count"))["total"] or 0

        return Response({
            "total_searches": total_searches,
            "reports": total_searches,
            "keywords": total_keywords,
            "last_search": last_search.keyword if last_search else "None",
            "chart_data": list(chart_data),
            "model_usage": model_usage,
            "top_keywords": top_keywords,
            "today_searches": today_count,
            "total_words_analyzed": total_words,
        })