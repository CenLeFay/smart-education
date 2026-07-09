import os
from dotenv import load_dotenv

load_dotenv()

class Settings:
    PROJECT_NAME: str = "Smart Education"
    PROJECT_VERSION: str = "1.0.0"
    
    MYSQL_USER: str = os.getenv("MYSQL_USER", "root")
    MYSQL_PASSWORD: str = os.getenv("MYSQL_PASSWORD", "root")
    MYSQL_SERVER: str = os.getenv("MYSQL_SERVER", "localhost")
    MYSQL_PORT: str = os.getenv("MYSQL_PORT", "3307")
    MYSQL_DB: str = os.getenv("MYSQL_DB", "smart_education")
    
    # 构造数据库 URL
    SQLALCHEMY_DATABASE_URL: str = f"mysql+pymysql://{MYSQL_USER}:{MYSQL_PASSWORD}@{MYSQL_SERVER}:{MYSQL_PORT}/{MYSQL_DB}"

    SECRET_KEY: str = os.getenv("SECRET_KEY", "your-secret-key-keep-it-secret")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
    ZHIPU_API_KEY: str = os.getenv("ZHIPU_API_KEY", "135c711fa24646509125f1af7ac8068d.VMaQjs1537W1BiYM")

settings = Settings()
