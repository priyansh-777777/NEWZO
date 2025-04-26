#!/bin/bash

# This script deploys the Python backend to a server
# Make sure to make it executable: chmod +x deploy.sh

# Build Docker image
echo "Building Docker image..."
docker build -t aipulse-backend .

# Tag the image
echo "Tagging image..."
docker tag aipulse-backend:latest your-registry/aipulse-backend:latest

# Push to registry
echo "Pushing to registry..."
docker push your-registry/aipulse-backend:latest

echo "Deployment complete!"
