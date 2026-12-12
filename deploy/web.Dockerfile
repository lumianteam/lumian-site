# Runtime-only image for a prebuilt standalone Next.js output.
# The server has too little RAM to run `next build`, so build elsewhere:
#   NEXT_PUBLIC_API_URL=https://api.sudostudio.ir npm run build
#   copy .next/standalone + .next/static + public into deploy/web/ on the server
FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
RUN addgroup -S app && adduser -S app -G app
COPY --chown=app:app web/ ./
USER app
EXPOSE 3000
CMD ["node", "server.js"]
