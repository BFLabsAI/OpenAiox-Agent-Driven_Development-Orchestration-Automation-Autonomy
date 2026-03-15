from __future__ import annotations

from dataclasses import dataclass
import os
from typing import Any, Callable, Dict, Optional

import httpx

from .gateway_models import GatewayAuthError, GatewayNonRetryableError, GatewayRetryableError


DEFAULT_BASE_URL_TEMPLATE = "https://{subdomain}.uazapi.com"
DEFAULT_TIMEOUT_SECONDS = 10.0


@dataclass
class UazapiAuthConfig:
    subdomain: str
    instance_token: Optional[str] = None
    admin_token: Optional[str] = None


class UazapiClient:
    def __init__(
        self,
        subdomain: Optional[str] = None,
        instance_token: Optional[str] = None,
        admin_token: Optional[str] = None,
        timeout_seconds: float = DEFAULT_TIMEOUT_SECONDS,
        base_url_template: str = DEFAULT_BASE_URL_TEMPLATE,
        client_factory: Optional[Callable[[], httpx.Client]] = None,
    ) -> None:
        resolved_subdomain = subdomain or os.getenv("UAZAPI_SUBDOMAIN")
        resolved_instance_token = instance_token or os.getenv("UAZAPI_INSTANCE_TOKEN") or os.getenv("UAZAPI_TOKEN")
        resolved_admin_token = admin_token or os.getenv("UAZAPI_ADMIN_TOKEN")

        if not resolved_subdomain:
            raise ValueError("UAZAPI subdomain is required")
        if not resolved_instance_token and not resolved_admin_token:
            raise ValueError("UAZAPI auth token is required")

        self.auth = UazapiAuthConfig(
            subdomain=resolved_subdomain,
            instance_token=resolved_instance_token,
            admin_token=resolved_admin_token,
        )
        self.timeout_seconds = timeout_seconds
        self.base_url = base_url_template.format(subdomain=resolved_subdomain).rstrip("/")
        self._client_factory = client_factory or (lambda: httpx.Client(timeout=self.timeout_seconds))

    def get(self, path: str, *, use_admin_token: bool = False, params: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        return self.request("GET", path, use_admin_token=use_admin_token, params=params)

    def post(
        self,
        path: str,
        *,
        body: Optional[Dict[str, Any]] = None,
        use_admin_token: bool = False,
        params: Optional[Dict[str, Any]] = None,
    ) -> Dict[str, Any]:
        return self.request("POST", path, body=body, use_admin_token=use_admin_token, params=params)

    def request(
        self,
        method: str,
        path: str,
        *,
        body: Optional[Dict[str, Any]] = None,
        use_admin_token: bool = False,
        params: Optional[Dict[str, Any]] = None,
    ) -> Dict[str, Any]:
        normalized_path = path if path.startswith("/") else "/{0}".format(path)
        headers = self._build_headers(use_admin_token=use_admin_token)

        try:
            with self._client_factory() as client:
                response = client.request(
                    method=method,
                    url="{0}{1}".format(self.base_url, normalized_path),
                    headers=headers,
                    json=body,
                    params=params,
                )
        except (httpx.TimeoutException, httpx.TransportError) as exc:
            raise GatewayRetryableError(
                message="uazapi_transport_error",
                status_code=0,
                code=exc.__class__.__name__,
            )

        if 200 <= response.status_code < 300:
            return self._read_json_body(response)

        self._raise_for_response(response)
        return {}

    def _build_headers(self, use_admin_token: bool) -> Dict[str, str]:
        token = self.auth.admin_token if use_admin_token else self.auth.instance_token
        header_name = "admintoken" if use_admin_token else "token"

        if not token:
            if use_admin_token:
                raise ValueError("UAZAPI admin token is required for admin requests")
            raise ValueError("UAZAPI instance token is required for instance requests")

        return {
            header_name: token,
            "Content-Type": "application/json",
            "Accept": "application/json",
        }

    def _raise_for_response(self, response: httpx.Response) -> None:
        status = response.status_code
        payload = self._read_json_body(response)
        code = self._extract_error_code(payload)
        message = self._extract_error_message(payload, status)

        if status == 429:
            retry_after = self._extract_retry_after_seconds(response, payload)
            raise GatewayRetryableError(
                message=message,
                status_code=status,
                code=code,
                retry_after_seconds=retry_after,
            )

        if status in (401, 403):
            raise GatewayAuthError(message=message, status_code=status, code=code)

        if status >= 500:
            raise GatewayRetryableError(message=message, status_code=status, code=code)

        raise GatewayNonRetryableError(message=message, status_code=status, code=code)

    def _read_json_body(self, response: httpx.Response) -> Dict[str, Any]:
        if not response.content:
            return {}
        try:
            payload = response.json()
            if isinstance(payload, dict):
                return payload
        except ValueError:
            return {}
        return {}

    def _extract_error_message(self, payload: Dict[str, Any], status: int) -> str:
        for key in ("message", "error", "detail"):
            value = payload.get(key)
            if isinstance(value, str) and value:
                return value
        return "uazapi_http_{0}".format(status)

    def _extract_error_code(self, payload: Dict[str, Any]) -> Optional[str]:
        for key in ("code", "error_code"):
            value = payload.get(key)
            if isinstance(value, str) and value:
                return value
        return None

    def _extract_retry_after_seconds(self, response: httpx.Response, payload: Dict[str, Any]) -> Optional[float]:
        header_value = response.headers.get("Retry-After")
        if header_value is not None:
            try:
                return float(header_value)
            except (TypeError, ValueError):
                pass

        body_value = payload.get("retry_after")
        if body_value is not None:
            try:
                return float(body_value)
            except (TypeError, ValueError):
                return None

        return None


def build_uazapi_client_from_env() -> UazapiClient:
    timeout_seconds = float(os.getenv("UAZAPI_HTTP_TIMEOUT_SECONDS", str(DEFAULT_TIMEOUT_SECONDS)))
    return UazapiClient(timeout_seconds=timeout_seconds)
