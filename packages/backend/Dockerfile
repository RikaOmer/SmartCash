FROM node:18-alpine

# Install OpenSSL for Prisma
RUN apk add --no-cache openssl

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy Prisma schema first
COPY prisma ./prisma/

# Generate Prisma Client
RUN npx prisma generate

# Copy the rest of the application
COPY . .

# Expose port
EXPOSE 3001

# Create uploads directory
RUN mkdir -p /app/uploads

# Run migrations and start server
# Temporarily skip migration to test connection
CMD ["sh", "-c", "echo 'DATABASE_URL=$DATABASE_URL' && npx prisma db push && npm run dev"]
