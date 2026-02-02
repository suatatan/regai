# Build Frontend
FROM node:18-alpine as build-stage
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ ./
RUN npm run build

# Backend and Production
FROM python:3.10-slim
WORKDIR /app

# Install dependencies
COPY backend/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# Copy backend code
COPY backend/ ./backend

# Copy built frontend
COPY --from=build-stage /app/frontend/dist ./static

# Expose port
EXPOSE 8000

# Start command
# We use a small script to serve static files in FastAPI or just use uvicorn
CMD ["python", "-m", "backend.main"]
