from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    app_name: str = "CrazyPM"
    debug: bool = False

    # API Keys
    anthropic_api_key: str = ""
    model_name: str = "claude-sonnet-4-20250514"

    # Auth
    secret_key: str = "change-this-in-production"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 60 * 24 * 7  # 7 days

    # Database
    database_url: str = "sqlite+aiosqlite:///./crazypm.db"

    # Usage limits (free tier)
    free_prd_limit: int = 3
    free_analysis_limit: int = 5

    class Config:
        env_file = ".env"


@lru_cache()
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
