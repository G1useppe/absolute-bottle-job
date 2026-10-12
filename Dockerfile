FROM node:22-slim

# Prisma requires OpenSSL inside the container
RUN apt-get update -y && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npx prisma generate
RUN npm run build

EXPOSE 3000

# Ensure the SQLite database tables exist on the mounted volume, then start Next.js
CMD ["sh", "-c", "npx prisma db push && npm start"]
