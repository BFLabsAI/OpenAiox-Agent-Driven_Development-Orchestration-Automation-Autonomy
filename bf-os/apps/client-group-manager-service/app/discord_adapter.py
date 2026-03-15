from __future__ import annotations

from dataclasses import dataclass
import os
from typing import Optional

import httpx


@dataclass
class DiscordApiError(Exception):
    message: str
    status_code: int
    retry_after_seconds: Optional[float] = None
    code: Optional[str] = None


@dataclass
class DiscordDispatchRequest:
    guild_id: str
    channel_id: str
    content: str


@dataclass
class DiscordDispatchResponse:
    message_id: str


class DiscordAdapter:
    def validate_connection(self, toolkit: str) -> bool:
        raise NotImplementedError

    def create_message(self, request: DiscordDispatchRequest) -> DiscordDispatchResponse:
        raise NotImplementedError


class DiscordBotHttpAdapter(DiscordAdapter):
    def __init__(self, token: str, timeout_seconds: float = 10.0, api_base: str = "https://discord.com/api/v10"):
        self.token = token
        self.timeout_seconds = timeout_seconds
        self.api_base = api_base.rstrip("/")

    def validate_connection(self, toolkit: str) -> bool:
        if toolkit != "discordbot":
            return False

        response = self._request("GET", "/users/@me")
        return response.status_code == 200

    def create_message(self, request: DiscordDispatchRequest) -> DiscordDispatchResponse:
        response = self._request(
            "POST",
            f"/channels/{request.channel_id}/messages",
            json={"content": request.content},
        )
        if response.status_code in {200, 201}:
            data = response.json()
            message_id = str(data.get("id", ""))
            if not message_id:
                raise DiscordApiError(message="missing_message_id", status_code=502, code="invalid_response")
            return DiscordDispatchResponse(message_id=message_id)

        retry_after = None
        code = None
        message = f"discord_http_{response.status_code}"
        try:
            data = response.json()
            retry_after_raw = data.get("retry_after")
            if retry_after_raw is not None:
                retry_after = float(retry_after_raw)
            code = data.get("code")
            if "message" in data and data["message"]:
                message = str(data["message"])
        except Exception:
            pass

        if response.status_code == 403:
            code = "permission_denied"

        raise DiscordApiError(
            message=message,
            status_code=response.status_code,
            retry_after_seconds=retry_after,
            code=str(code) if code is not None else None,
        )

    def _request(self, method: str, path: str, json: Optional[dict] = None) -> httpx.Response:
        headers = {
            "Authorization": f"Bot {self.token}",
            "Content-Type": "application/json",
        }
        with httpx.Client(timeout=self.timeout_seconds) as client:
            return client.request(
                method=method,
                url=f"{self.api_base}{path}",
                headers=headers,
                json=json,
            )


class NoopDiscordAdapter(DiscordAdapter):
    """Default adapter for local/dev when real MCP integration is not wired yet."""

    def validate_connection(self, toolkit: str) -> bool:
        return False

    def create_message(self, request: DiscordDispatchRequest) -> DiscordDispatchResponse:
        raise DiscordApiError(
            message="Discord adapter not configured",
            status_code=503,
            code="adapter_not_configured",
        )


def build_discord_adapter_from_env() -> DiscordAdapter:
    token = os.getenv("DISCORD_BOT_TOKEN")
    if not token:
        return NoopDiscordAdapter()
    api_base = os.getenv("DISCORD_API_BASE", "https://discord.com/api/v10")
    timeout_seconds = float(os.getenv("DISCORD_HTTP_TIMEOUT_SECONDS", "10"))
    return DiscordBotHttpAdapter(token=token, timeout_seconds=timeout_seconds, api_base=api_base)
