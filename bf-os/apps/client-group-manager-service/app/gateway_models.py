from __future__ import annotations

from dataclasses import dataclass
from typing import Optional


@dataclass
class GatewayApiError(Exception):
    message: str
    status_code: int
    retryable: bool
    code: Optional[str] = None
    retry_after_seconds: Optional[float] = None


class GatewayRetryableError(GatewayApiError):
    def __init__(
        self,
        message: str,
        status_code: int,
        code: Optional[str] = None,
        retry_after_seconds: Optional[float] = None,
    ) -> None:
        super().__init__(
            message=message,
            status_code=status_code,
            retryable=True,
            code=code,
            retry_after_seconds=retry_after_seconds,
        )


class GatewayNonRetryableError(GatewayApiError):
    def __init__(
        self,
        message: str,
        status_code: int,
        code: Optional[str] = None,
        retry_after_seconds: Optional[float] = None,
    ) -> None:
        super().__init__(
            message=message,
            status_code=status_code,
            retryable=False,
            code=code,
            retry_after_seconds=retry_after_seconds,
        )


class GatewayAuthError(GatewayNonRetryableError):
    """Authentication/permission failure (401/403)."""
