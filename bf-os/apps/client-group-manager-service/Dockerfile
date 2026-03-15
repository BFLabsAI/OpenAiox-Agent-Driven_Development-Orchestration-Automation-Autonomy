FROM python:3.11-slim

WORKDIR /app

COPY pyproject.toml /app/
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir fastapi==0.115.0 pydantic==2.9.2 uvicorn==0.30.6 httpx==0.27.2 starlette==0.38.6 anyio==4.4.0

COPY app /app/app
COPY migrations /app/migrations
COPY scripts /app/scripts

ENV DB_PATH=/app/data/client_group_manager.db
ENV TRIAGE_CONFIDENCE_THRESHOLD=0.70
ENV PORT=8081

RUN mkdir -p /app/data

EXPOSE 8081

CMD ["sh", "-c", "python scripts/migrate.py && uvicorn app.main:app --host 0.0.0.0 --port ${PORT}"]
