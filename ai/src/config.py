from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    anthropic_api_key: str = ""
    node_api_url: str = "http://localhost:3000"
    node_api_email: str = "admin@osengine.com"
    node_api_password: str = "admin123"
    ai_port: int = 8000

    model_config = {"env_file": ".env", "extra": "ignore"}


settings = Settings()
