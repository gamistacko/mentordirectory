# Development image for the Mentor Directory.
# Source is bind-mounted at /app by docker-compose.base44.yml; dependencies live in a
# named volume seeded from this image. Nothing here bakes application source into the image.
FROM node:22

WORKDIR /app

ENV NEXT_TELEMETRY_DISABLED=1 \
    NODE_ENV=development

# Dependencies first, so a source edit never invalidates this layer.
COPY package.json package-lock.json* ./
RUN npm install --no-audit --no-fund

# Prisma needs the schema to generate its client at build time.
COPY prisma ./prisma
RUN npx prisma generate

EXPOSE 3000

CMD ["npm", "run", "dev"]
