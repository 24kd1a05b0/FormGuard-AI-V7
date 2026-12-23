# Optional cloud runtime: installs the same real optional OCR/PDF executables used locally.
FROM node:24-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends tesseract-ocr poppler-utils && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY --chown=node:node . .
RUN mkdir -p /app/data && chown node:node /app/data
USER node
ENV NODE_ENV=production
ENV FORMGUARD_HOST=0.0.0.0 PORT=10000 FORMGUARD_DATA_DIR=/app/data
EXPOSE 10000
CMD ["npm","start"]
