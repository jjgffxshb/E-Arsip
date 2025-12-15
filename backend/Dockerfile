FROM node:20-alpine

RUN apk add --no-cache openssl

WORKDIR /app

COPY package*.json ./
COPY prisma ./prisma/

RUN npm install

COPY . .

RUN npx prisma generate
RUN npm run build

# Verify build output exists
RUN ls -la dist/

EXPOSE 3001

CMD ["node", "dist/src/main.js"]
