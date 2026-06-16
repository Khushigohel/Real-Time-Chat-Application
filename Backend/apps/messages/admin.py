from django.contrib import admin
from .models import Messages,MessageRead
# Register your models here.

admin.site.register([MessageRead,Messages])
