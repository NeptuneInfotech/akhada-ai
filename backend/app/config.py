from pathlib import Path
from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


ROOT_ENV = Path(__file__).resolve().parents[2] / ".env"
LOCAL_ENV = Path(__file__).resolve().parents[1] / ".env"


class Settings(BaseSettings):
    sarvam_api_key: str = ""
    spokiva_dispatch_url: str = ""
    spokiva_status_base_url: str = ""
    spokiva_api_key: str = ""
    spokiva_pstn_daily_max: int = 8
    database_path: str = str(Path(__file__).resolve().parents[1] / "akhada_ai.db")
    cors_origins: str = "http://localhost:3000,http://127.0.0.1:3000,http://localhost:3015,http://127.0.0.1:3015"
    rate_limit_enabled: bool = True
    rate_limit_per_hour: int = 30
    daily_max_ai_calls: int = 300

    model_config = SettingsConfigDict(
        env_file=[str(ROOT_ENV), str(LOCAL_ENV)],
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
