from sqlalchemy import Column, Integer, String, DateTime, Boolean
from sqlalchemy.ext.declarative import declarative_base
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

Base = declarative_base()

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    is_admin = Column(Boolean, default=False)
    expire_date = Column(DateTime)
    is_active = Column(Boolean, default=True)

class UserCreate(BaseModel):
    username: str
    password: str
    is_admin: bool = False
    expire_years: int = 1

class UserOut(BaseModel):
    id: int
    username: str
    is_admin: bool
    expire_date: datetime
    is_active: bool

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

class ScrapeRequest(BaseModel):
    start_date: str  # DD.MM.YYYY
    end_date: str    # DD.MM.YYYY

class SearchQuery(BaseModel):
    query: str
    limit: int = 10

class Article(BaseModel):
    title: str
    link: str
    date: str
    metadata: Optional[dict] = None
