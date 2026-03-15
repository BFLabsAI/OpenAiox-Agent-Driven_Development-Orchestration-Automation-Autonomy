.PHONY: setup run test migrate smoke docker-build docker-run

setup:
	python3 -m venv .venv
	. .venv/bin/activate && pip install fastapi==0.115.0 pydantic==2.9.2 uvicorn==0.30.6 pytest==8.3.3 httpx==0.27.2 starlette==0.38.6 anyio==4.4.0

run:
	. .venv/bin/activate && uvicorn app.main:app --reload --port 8081

test:
	. .venv/bin/activate && PYTHONPATH=. pytest -q

migrate:
	. .venv/bin/activate && python scripts/migrate.py

smoke:
	. .venv/bin/activate && python scripts/smoke_test.py

docker-build:
	docker build -t client-group-manager-service:local .

docker-run:
	docker run --rm -p 8081:8081 --env-file .env.example client-group-manager-service:local
