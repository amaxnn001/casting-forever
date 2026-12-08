FROM node:24-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --include=dev

COPY . .
RUN npm run build

EXPOSE 5050
ENV PORT=5050

CMD ["npm", "start"]
