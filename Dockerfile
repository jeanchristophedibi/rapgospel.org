FROM node:22-alpine AS build
RUN corepack enable
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --config.strictDepBuilds=false
COPY . .
# NEXT_PUBLIC_* are inlined at build time
ARG NEXT_PUBLIC_RAPGOSPEL_API_URL
ARG NEXT_PUBLIC_RAPGOSPEL_API_KEY
ARG NEXT_PUBLIC_BEATSTORE_URL
ARG NEXT_PUBLIC_LISTENER_KEY
RUN pnpm build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
EXPOSE 3000
CMD ["node", "server.js"]
