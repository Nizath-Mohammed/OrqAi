"""
Shared configuration — loaded by both ai-engine and backend.
Usage: from shared.config import settings
"""
import os
from dotenv import load_dotenv

load_dotenv()

# Ensure a dummy OpenAI key exists so CrewAI doesn't crash on import.
# We use Groq as the actual LLM provider.
if not os.getenv("OPENAI_API_KEY"):
    os.environ["OPENAI_API_KEY"] = "sk-dummy-not-used-we-use-groq"

try:
    from pydantic_settings import BaseSettings

    class Settings(BaseSettings):
        GROQ_API_KEY: str = ""
        CHROMA_PATH: str = "./chroma_db"
        OPENAI_API_KEY: str = "sk-dummy-not-used-we-use-groq"
        DATABASE_URL: str = ""

        class Config:
            env_file = ".env"
            extra = "allow"

    settings = Settings()

except ImportError:
    # Fallback if pydantic-settings not installed
    class _SimpleSettings:
        GROQ_API_KEY: str = os.getenv("GROQ_API_KEY", "")
        CHROMA_PATH: str = os.getenv("CHROMA_PATH", "./chroma_db")
        OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "sk-dummy-not-used-we-use-groq")
        DATABASE_URL: str = os.getenv("DATABASE_URL", "")

    settings = _SimpleSettings()
