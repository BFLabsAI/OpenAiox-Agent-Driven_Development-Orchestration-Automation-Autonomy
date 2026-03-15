from __future__ import annotations

from typing import Callable

import httpx
import pytest

from app.gateway_models import GatewayAuthError, GatewayNonRetryableError, GatewayRetryableError
from app.uazapi_client import UazapiClient


class _ClientFactory:
    def __init__(self, handler: Callable[[httpx.Request], httpx.Response]) -> None:
        self._transport = httpx.MockTransport(handler)

    def __call__(self) -> httpx.Client:
        return httpx.Client(transport=self._transport)


def test_base_url_template_and_instance_token_header_from_constructor() -> None:
    captured = {}

    def handler(request: httpx.Request) -> httpx.Response:
        captured["url"] = str(request.url)
        captured["token"] = request.headers.get("token")
        captured["admin"] = request.headers.get("admintoken")
        return httpx.Response(200, json={"ok": True})

    client = UazapiClient(
        subdomain="acme",
        instance_token="instance-123",
        client_factory=_ClientFactory(handler),
    )

    body = client.get("/instance/status")

    assert body == {"ok": True}
    assert captured["url"] == "https://acme.uazapi.com/instance/status"
    assert captured["token"] == "instance-123"
    assert captured["admin"] is None


def test_auth_headers_loaded_from_env(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("UAZAPI_SUBDOMAIN", "from-env")
    monkeypatch.setenv("UAZAPI_TOKEN", "env-instance")

    captured = {}

    def handler(request: httpx.Request) -> httpx.Response:
        captured["url"] = str(request.url)
        captured["token"] = request.headers.get("token")
        return httpx.Response(200, json={"ok": True})

    client = UazapiClient(client_factory=_ClientFactory(handler))
    client.get("instance/status")

    assert captured["url"] == "https://from-env.uazapi.com/instance/status"
    assert captured["token"] == "env-instance"


def test_admin_token_header_is_used_for_admin_requests() -> None:
    captured = {}

    def handler(request: httpx.Request) -> httpx.Response:
        captured["token"] = request.headers.get("token")
        captured["admin"] = request.headers.get("admintoken")
        return httpx.Response(200, json={"ok": True})

    client = UazapiClient(
        subdomain="acme",
        instance_token="instance-123",
        admin_token="admin-456",
        client_factory=_ClientFactory(handler),
    )

    client.get("/webhook", use_admin_token=True)

    assert captured["token"] is None
    assert captured["admin"] == "admin-456"


def test_429_maps_to_retryable_error_with_retry_after_from_body() -> None:
    def handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(429, json={"message": "rate limit", "retry_after": 2.5, "code": "rate_limited"})

    client = UazapiClient(
        subdomain="acme",
        instance_token="instance-123",
        client_factory=_ClientFactory(handler),
    )

    with pytest.raises(GatewayRetryableError) as exc_info:
        client.post("/send/text", body={"text": "hello"})

    exc = exc_info.value
    assert exc.status_code == 429
    assert exc.retryable is True
    assert exc.retry_after_seconds == 2.5
    assert exc.code == "rate_limited"


def test_429_retry_after_prefers_header() -> None:
    def handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(
            429,
            headers={"Retry-After": "7"},
            json={"message": "rate limit", "retry_after": 2.0},
        )

    client = UazapiClient(
        subdomain="acme",
        instance_token="instance-123",
        client_factory=_ClientFactory(handler),
    )

    with pytest.raises(GatewayRetryableError) as exc_info:
        client.get("/group/list")

    assert exc_info.value.retry_after_seconds == 7.0


def test_401_and_403_map_to_non_retryable_auth_errors() -> None:
    statuses = [401, 403]

    def handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(statuses.pop(0), json={"message": "forbidden"})

    client = UazapiClient(
        subdomain="acme",
        instance_token="instance-123",
        client_factory=_ClientFactory(handler),
    )

    with pytest.raises(GatewayAuthError) as first:
        client.get("/instance/status")
    with pytest.raises(GatewayAuthError) as second:
        client.get("/instance/status")

    assert first.value.retryable is False
    assert second.value.retryable is False
    assert first.value.status_code == 401
    assert second.value.status_code == 403


def test_400_is_non_retryable_and_500_is_retryable() -> None:
    statuses = [400, 500]

    def handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(statuses.pop(0), json={"message": "error"})

    client = UazapiClient(
        subdomain="acme",
        instance_token="instance-123",
        client_factory=_ClientFactory(handler),
    )

    with pytest.raises(GatewayNonRetryableError) as first:
        client.get("/chat/find")
    with pytest.raises(GatewayRetryableError) as second:
        client.get("/chat/find")

    assert first.value.status_code == 400
    assert first.value.retryable is False
    assert second.value.status_code == 500
    assert second.value.retryable is True
