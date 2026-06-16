from urllib.parse import parse_qs
from channels.db import database_sync_to_async
from channels.middleware import BaseMiddleware
from rest_framework_simplejwt.tokens import AccessToken
from apps.accounts.models import User

@database_sync_to_async
def get_user(token):
    try:
        access_token = AccessToken(token)

        print("TOKEN DATA:", access_token)

        user_id = access_token["user_id"]

        print("USER ID:", user_id)

        user = User.objects.get(id=user_id)

        print("FOUND USER:", user)

        return user

    except Exception as e:
        print("JWT ERROR:", e)
        return None


class JWTAuthMiddleware(BaseMiddleware):

    async def __call__(self, scope, receive, send):
        query_string = scope["query_string"].decode()
        query_params = parse_qs(query_string)
        token = query_params.get("token")

        if token:
            user = await get_user(token[0])
            scope["user"] = user
        else:
            scope["user"] = None

        return await super().__call__(scope,receive,send)