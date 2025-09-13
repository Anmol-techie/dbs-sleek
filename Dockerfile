FROM node:20-alpine

WORKDIR /app

# Install required packages
RUN apk add --no-cache python3 make g++ postgresql-client

# Copy package files
COPY package*.json ./
COPY prisma ./prisma/

# Install dependencies
RUN npm ci

# Copy all application files
COPY . .

# Generate Prisma client
RUN npx prisma generate

# Build the application
RUN npm run build

# Create uploads directory
RUN mkdir -p /app/uploads

# Make entrypoint executable
RUN chmod +x docker-entrypoint.sh

# Expose ports
EXPOSE 5177 3008

# Start the application
CMD ["./docker-entrypoint.sh"]