FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
ARG VITE_GRAPHQL_ENDPOINT
ARG VITE_SESSION_ID
ARG VITE_NOMINATIM_ENDPOINT
ENV VITE_GRAPHQL_ENDPOINT=$VITE_GRAPHQL_ENDPOINT \
    VITE_SESSION_ID=$VITE_SESSION_ID \
    VITE_NOMINATIM_ENDPOINT=$VITE_NOMINATIM_ENDPOINT
RUN npm run build

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
