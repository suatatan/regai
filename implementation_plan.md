# Implementation Plan - Resmi Gazete Scraper & Search

## 1. Backend Architecture (FastAPI)
- **Scraper**: Async crawler using `httpx` and `BeautifulSoup`.
- **Vector DB**: ChromaDB for storing article titles and links with semantic embeddings.
- **RDBMS**: SQLite for user accounts, expiration dates, and roles (admin/user).
- **Auth**: JWT based authentication.

## 2. Frontend Design (Vite + React)
- **Theme**: Premium Dark Mode with Glassmorphism.
- **Pages**:
    - Login Page
    - Search Dashboard (Landing)
    - Admin Panel (User management)
    - Scraping Control Panel

## 3. Data Flow
1. User triggers scrape with a date range.
2. Backend iterates dates, fetches HTML, parses titles/links.
3. Data is embedded and stored in ChromaDB.
4. User searches via text query.
5. Backend performs similarity search and returns results.

## 4. Dockerization
- Multi-stage Dockerfile to build frontend and serve via backend or Nginx.
- Docker Compose for persistence.
