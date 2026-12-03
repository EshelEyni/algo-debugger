# The web version of Algo Debugger: a static site served by nginx.
# There is no backend. In the browser, user data falls back to localStorage (src/debugger/userData.ts).

# ── Build: compile the two pages (index.html and animation.html) into dist/ ──
FROM node:24-alpine AS build
# Electron is only for the desktop app. Skip its large binary download.
ENV ELECTRON_SKIP_BINARY_DOWNLOAD=1
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Fail the image build if a problem file has an error.
RUN npm run check && npm run build

# ── Serve: nginx with only the built files ──
FROM nginx:1.29-alpine
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
