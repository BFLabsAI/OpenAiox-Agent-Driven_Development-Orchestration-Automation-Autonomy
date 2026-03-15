from __future__ import annotations

import random


def compute_backoff_seconds(attempt: int, base_seconds: float = 2.0, max_seconds: float = 60.0) -> float:
    # Exponential backoff + bounded jitter in [0, 0.5)
    exponential = min(max_seconds, base_seconds * (2 ** max(0, attempt - 1)))
    jitter = random.random() * 0.5
    return min(max_seconds, exponential + jitter)
