# Regulatory AI Assistant - Docker Deployment Guide

## Local Development

```bash
# Build and run locally
docker-compose up --build

# Run in detached mode
docker-compose up -d

# View logs
docker-compose logs -f

# Stop containers
docker-compose down
```

Access the application at: http://localhost:8080

## Production Deployment

### Build Production Image

```bash
# Build production image
docker-compose -f docker-compose.prod.yml build

# Run production container
docker-compose -f docker-compose.prod.yml up -d
```

### Deploy to Cloud (AWS, Azure, GCP)

#### Option 1: Docker Hub

```bash
# Tag image
docker tag regai_app:latest yourusername/regai:latest

# Push to Docker Hub
docker push yourusername/regai:latest

# Pull and run on server
docker pull yourusername/regai:latest
docker run -d -p 80:8000 yourusername/regai:latest
```

#### Option 2: AWS ECR + ECS

```bash
# Login to ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin YOUR_ACCOUNT.dkr.ecr.us-east-1.amazonaws.com

# Build and tag
docker build -f Dockerfile.prod -t regai:latest .
docker tag regai:latest YOUR_ACCOUNT.dkr.ecr.us-east-1.amazonaws.com/regai:latest

# Push to ECR
docker push YOUR_ACCOUNT.dkr.ecr.us-east-1.amazonaws.com/regai:latest

# Deploy to ECS using AWS Console or CLI
```

#### Option 3: Azure Container Instances

```bash
# Login to Azure
az login

# Create resource group
az group create --name regai-rg --location eastus

# Create container registry
az acr create --resource-group regai-rg --name regairegistry --sku Basic

# Build and push
az acr build --registry regairegistry --image regai:latest --file Dockerfile.prod .

# Deploy container
az container create \
  --resource-group regai-rg \
  --name regai-app \
  --image regairegistry.azurecr.io/regai:latest \
  --dns-name-label regai-app \
  --ports 80
```

#### Option 4: Google Cloud Run

```bash
# Build and deploy
gcloud builds submit --tag gcr.io/PROJECT_ID/regai
gcloud run deploy regai --image gcr.io/PROJECT_ID/regai --platform managed --region us-central1 --allow-unauthenticated
```

### Environment Variables

Create a `.env` file for production:

```env
ENV=production
DATABASE_URL=postgresql://user:pass@host:5432/db
SECRET_KEY=your-secret-key-here
ALLOWED_ORIGINS=https://yourdomain.com
```

### Nginx Reverse Proxy (Optional)

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### SSL Certificate (Let's Encrypt)

```bash
# Install Certbot
sudo apt-get install certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d yourdomain.com
```

## Monitoring

```bash
# Container stats
docker stats

# Container logs
docker-compose logs -f app

# Health check
curl http://localhost:8080/docs
```

## Troubleshooting

### Build takes too long
- The initial build downloads PyTorch and ChromaDB which are large packages
- Subsequent builds use Docker cache and are much faster
- Use `docker-compose build` without `--no-cache` for faster builds

### Container won't start
```bash
# Check logs
docker-compose logs app

# Check container status
docker ps -a

# Rebuild
docker-compose down -v
docker-compose up --build
```

### Database issues
```bash
# Reset database
docker-compose down -v
docker volume prune
docker-compose up --build
```

## Backup and Restore

```bash
# Backup data
docker cp regai_app:/app/chroma_db ./backup/chroma_db
docker cp regai_app:/app/sql_app.db ./backup/sql_app.db

# Restore data
docker cp ./backup/chroma_db regai_app:/app/chroma_db
docker cp ./backup/sql_app.db regai_app:/app/sql_app.db
```
