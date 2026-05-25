# Use a lightweight Node base image
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy dependency manifests
COPY package*.json ./

# Install production dependencies
RUN npm ci --only=production

# Copy application source code
COPY . .

# Expose backend service port
EXPOSE 5000

# Set environment variables
ENV NODE_ENV=production

# Run start script
CMD ["node", "server.js"]
