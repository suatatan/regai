from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from typing import List
import os

from . import models, database, auth, scraper, vector_store

from contextlib import asynccontextmanager

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup logic
    database.init_db()
    db = next(database.get_db())
    admin = db.query(models.User).filter(models.User.username == "admin").first()
    if not admin:
        hashed_pw = auth.get_password_hash("admin123")
        new_admin = models.User(
            username="admin",
            hashed_password=hashed_pw,
            is_admin=True,
            expire_date=datetime.utcnow() + timedelta(days=3650),
            is_active=True
        )
        db.add(new_admin)
        db.commit()
    yield
    # Shutdown logic (optional)

app = FastAPI(title="Resmi Gazete Intelligence", lifespan=lifespan)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/token", response_model=models.Token)
async def login_for_access_token(db: Session = Depends(database.get_db), form_data: OAuth2PasswordRequestForm = Depends()):
    user = db.query(models.User).filter(models.User.username == form_data.username).first()
    if not user or not auth.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    if user.expire_date < datetime.utcnow():
        raise HTTPException(status_code=403, detail="Account expired")
        
    access_token = auth.create_access_token(data={"sub": user.username})
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/users/me", response_model=models.UserOut)
async def read_users_me(current_user: models.User = Depends(auth.get_current_user)):
    return current_user

# Admin routes
@app.get("/admin/users", response_model=List[models.UserOut])
async def list_users(db: Session = Depends(database.get_db), admin: models.User = Depends(auth.get_current_admin_user)):
    return db.query(models.User).all()

@app.post("/admin/users", response_model=models.UserOut)
async def create_user(user: models.UserCreate, db: Session = Depends(database.get_db), admin: models.User = Depends(auth.get_current_admin_user)):
    db_user = db.query(models.User).filter(models.User.username == user.username).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Username already registered")
    
    expire_date = datetime.utcnow() + timedelta(days=365 * user.expire_years)
    new_user = models.User(
        username=user.username,
        hashed_password=auth.get_password_hash(user.password),
        is_admin=user.is_admin,
        expire_date=expire_date,
        is_active=True
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

# Scraper routes
@app.post("/scrape")
async def trigger_scrape(req: models.ScrapeRequest, current_user: models.User = Depends(auth.get_current_user)):
    articles = await scraper.scrape_range(req.start_date, req.end_date)
    if articles:
        vector_store.add_articles(articles)
    return {"status": "success", "count": len(articles)}

# Search routes
@app.post("/search")
async def search(query: models.SearchQuery, current_user: models.User = Depends(auth.get_current_user)):
    return vector_store.search_articles(query.query, query.limit)

# Serve Frontend static files
if os.path.exists("static"):
    app.mount("/", StaticFiles(directory="static", html=True), name="static")
elif os.path.exists("../static"):
    app.mount("/", StaticFiles(directory="../static", html=True), name="static")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
