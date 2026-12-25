# 1) infra (Mongo + Redis)
docker run -d -p 27017:27017 mongo:7
docker run -d -p 6379:6379 redis:7

# 2) backend
cd server && cp .env.example .env && npm install && npm run dev

# 3) frontend
cd client && npm install && npm run dev