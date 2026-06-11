from pydantic_settings import BaseSettings
from typing import List
import os

class Settings(BaseSettings):
    PROJECT_NAME: str = "DigiVault API"
    ENV: str = "development"
    
    # Single database URL provided by Render
    DATABASE_URL: str = "postgresql://postgres:postgres@localhost:5432/digivault"
    
    # Security Config
    SECRET_KEY: str = "9a3bc3d6796c567823b1239c8942b083a216f9a0e6912384a8d46f903823cd02"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440
    
    # WarriorPlus Config
    WARRIORPLUS_SECURITY_KEY: str = "sk_test_digivault_demo"
    
    CORS_ORIGINS: str = "http://localhost:5173,http://127.0.0.1:5173,https://ivory-zebra-939186.hostingersite.com"
    
    # Database Connection Pool settings
    DB_POOL_SIZE: int = 5
    DB_MAX_OVERFLOW: int = 10

    @property
    def async_database_url(self) -> str:
        """Dynamically construct an async connection string suitable for asyncpg."""
        url = self.DATABASE_URL
        if url.startswith("postgres://"):
            url = url.replace("postgres://", "postgresql+asyncpg://", 1)
        elif url.startswith("postgresql://"):
            url = url.replace("postgresql://", "postgresql+asyncpg://", 1)
            
        # Clean up query parameters for asyncpg compatibility
        if "?" in url:
            base, query = url.split("?", 1)
            params = query.split("&")
            new_params = []
            has_ssl = False
            for param in params:
                if "=" in param:
                    k, v = param.split("=", 1)
                    if k == "sslmode" and v in ("require", "verify-ca", "verify-full"):
                        has_ssl = True
                    elif k == "ssl" and v.lower() in ("true", "require"):
                        has_ssl = True
                    elif k in ("sslmode", "channel_binding"):
                        # Remove parameters incompatible with asyncpg
                        continue
                    else:
                        new_params.append(param)
                else:
                    new_params.append(param)
            
            if has_ssl:
                new_params.append("ssl=require")
                
            if new_params:
                url = f"{base}?{'&'.join(new_params)}"
            else:
                url = base
        return url

    @property
    def sync_database_url(self) -> str:
        """Construct a sync connection string suitable for Alembic (resolving postgres:// issues)."""
        url = self.DATABASE_URL
        if url.startswith("postgres://"):
            url = url.replace("postgres://", "postgresql://", 1)
        return url

    @property
    def cors_origins_list(self) -> List[str]:
        if not self.CORS_ORIGINS:
            origins = []
        elif self.CORS_ORIGINS == "*":
            return ["*"]
        else:
            origins = [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]
        
        # Always allow the production frontend URL in CORS
        prod_origin = "https://ivory-zebra-939186.hostingersite.com"
        if prod_origin not in origins:
            origins.append(prod_origin)
            
        return origins

    class Config:
        env_file = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), ".env")
        env_file_encoding = "utf-8"
        extra = "ignore"

settings = Settings()
StandardSettings = Settings
