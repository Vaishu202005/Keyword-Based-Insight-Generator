from django.db import models
from django.contrib.auth.models import User


class SearchHistory(models.Model):
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE
    )

    keyword = models.CharField(
        max_length=255
    )

    summary = models.TextField()

    scraped_content = models.TextField()

    model_used = models.CharField(
        max_length=50,
        default="Gemini"
    )

    word_count = models.IntegerField(
        default=0
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.keyword} ({self.model_used})"