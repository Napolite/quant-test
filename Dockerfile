FROM node:22-alpine AS build
WORKDIR /app

# Copy lockfiles to leverage Docker layer caching
COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

FROM node:22-alpine
WORKDIR /app

# Pull the compiled build directory from the previous stage
COPY --from=build /app/dist ./dist

# Install the serving utility globally inside the container runtime
RUN npm install -g serve

EXPOSE 3000

# Serve static assets with routing fallback to handle client-side URLs seamlessly
CMD ["serve", "-s", "dist", "-l", "3000"]