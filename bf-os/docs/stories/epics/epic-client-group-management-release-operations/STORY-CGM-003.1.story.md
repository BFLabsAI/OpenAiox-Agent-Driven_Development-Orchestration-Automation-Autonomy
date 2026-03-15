# Story: Deployment Pipeline and Environment Promotion Controls

## Story ID
STORY-CGM-003.1

## Epic
EPIC-CGM-003

## Status
Draft

## Acceptance Criteria
1. CI pipeline runs tests, migrations checks, and image build on merge.
2. Promotion to staging/prod requires explicit approval gates.
3. Environment variable contract is validated before deploy.
4. Failed deploy auto-stops and emits alert.
