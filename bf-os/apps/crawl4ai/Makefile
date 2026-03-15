.PHONY: setup doctor smoke save-job crawl-site

PYTHON := python3.12
VENV_BIN := .venv/bin
VENV_PYTHON := $(VENV_BIN)/python
CRAWL4AI_SETUP := $(VENV_BIN)/crawl4ai-setup
CRAWL4AI_DOCTOR := $(VENV_BIN)/crawl4ai-doctor
CRAWL4AI_BASE := /tmp/bf-os-crawl4ai

setup:
	uv venv --python $(PYTHON) --allow-existing
	uv pip install --python $(VENV_PYTHON) -e ".[dev]"
	CRAWL4_AI_BASE_DIRECTORY=$(CRAWL4AI_BASE) $(CRAWL4AI_SETUP)
	CRAWL4_AI_BASE_DIRECTORY=$(CRAWL4AI_BASE) $(VENV_PYTHON) scripts/prepare_runtime.py
	CRAWL4_AI_BASE_DIRECTORY=$(CRAWL4AI_BASE) $(CRAWL4AI_DOCTOR)

doctor:
	CRAWL4_AI_BASE_DIRECTORY=$(CRAWL4AI_BASE) $(VENV_PYTHON) scripts/prepare_runtime.py
	CRAWL4_AI_BASE_DIRECTORY=$(CRAWL4AI_BASE) $(CRAWL4AI_DOCTOR)

smoke:
	CRAWL4_AI_BASE_DIRECTORY=$(CRAWL4AI_BASE) $(VENV_PYTHON) scripts/prepare_runtime.py
	CRAWL4_AI_BASE_DIRECTORY=$(CRAWL4AI_BASE) $(VENV_PYTHON) scripts/smoke_test.py

save-job:
	test -n "$(SOURCE_DIR)"
	test -n "$(JOB_NAME)"
	$(VENV_PYTHON) scripts/save_job.py --source-dir "$(SOURCE_DIR)" --job-name "$(JOB_NAME)"

crawl-site:
	test -n "$(URL)"
	test -n "$(JOB_NAME)"
	CRAWL4_AI_BASE_DIRECTORY=$(CRAWL4AI_BASE) $(VENV_PYTHON) scripts/prepare_runtime.py
	CRAWL4_AI_BASE_DIRECTORY=$(CRAWL4AI_BASE) $(VENV_PYTHON) scripts/crawl_site_fit.py --url "$(URL)" --job-name "$(JOB_NAME)" $(if $(MAX_URLS),--max-urls "$(MAX_URLS)")
