from django.db import models


class Post(models.Model):
    POST_TYPES = [
        ('OFFER', 'Offering'),
        ('REQUEST', 'Requesting'),
    ]

    title = models.CharField(max_length=200)
    description = models.TextField()
    category = models.CharField(max_length=100)

    post_type = models.CharField(
        max_length=10,
        choices=POST_TYPES
    )

    location = models.CharField(max_length=200)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title



