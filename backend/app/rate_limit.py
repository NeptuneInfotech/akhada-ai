from collections import defaultdict, deque
from datetime import date
import threading
import time
from fastapi import HTTPException, Request

from app.config import get_settings


class CreditGuardLimiter:
    """In-memory per-IP hourly rate limiter + daily global AI call cap to protect hackathon credits."""

    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._ip_hits: dict[str, deque[float]] = defaultdict(deque)
        self._daily_date: date = date.today()
        self._daily_count: int = 0

    def check(self, request: Request) -> None:
        settings = get_settings()
        if not settings.rate_limit_enabled:
            return

        client_ip = (
            request.headers.get("cf-connecting-ip")
            or request.headers.get("x-forwarded-for", "").split(",")[0].strip()
            or (request.client.host if request.client else "unknown")
        )
        now = time.time()
        window_seconds = 3600

        with self._lock:
            today = date.today()
            if today != self._daily_date:
                self._daily_date = today
                self._daily_count = 0

            if self._daily_count >= settings.daily_max_ai_calls:
                raise HTTPException(
                    status_code=429,
                    detail="Daily demo AI quota reached for today. Please try again tomorrow!",
                )

            q = self._ip_hits[client_ip]
            while q and (now - q[0]) > window_seconds:
                q.popleft()

            if len(q) >= settings.rate_limit_per_hour:
                raise HTTPException(
                    status_code=429,
                    detail="Rate limit exceeded (max demo requests per hour). Please wait a bit.",
                )

            q.append(now)
            self._daily_count += 1


limiter = CreditGuardLimiter()


def enforce_rate_limit(request: Request) -> None:
    limiter.check(request)
