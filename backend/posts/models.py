
from django.db import models
from django.contrib.auth.models import User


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

    owner = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='posts',
        null=True,
        blank=True
    )

    image = models.ImageField(
        upload_to="post_images/",
        blank=True,
        null=True
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title


class UserProfile(models.Model):
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='profile'
    )

    bio = models.TextField(
        max_length=250,
        blank=True,
        default=""
    )

    def __str__(self):
        return self.user.username + "'s Profile"























