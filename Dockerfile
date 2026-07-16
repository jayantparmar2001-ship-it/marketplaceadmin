# Build Stage
FROM node:20-slim AS builder

WORKDIR /app

# Copy dependency files and install
COPY package.json package-lock.json ./
RUN npm ci

# Copy the rest of the application
COPY . .

# Accept the role as a build argument (Render will pass this from Env Vars)
ARG EXPO_PUBLIC_APP_ROLE=admin
ENV EXPO_PUBLIC_APP_ROLE=$EXPO_PUBLIC_APP_ROLE

# Export the Expo Web Build using the role
RUN npx expo export -p web

# Production Stage (Nginx)
FROM nginx:alpine

# Remove default nginx static assets
RUN rm -rf /usr/share/nginx/html/*

# Copy the static assets from the builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy our custom Nginx config to handle the React Navigation (SPA routing)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose port 80
EXPOSE 80

# Run Nginx
CMD ["nginx", "-g", "daemon off;"]
