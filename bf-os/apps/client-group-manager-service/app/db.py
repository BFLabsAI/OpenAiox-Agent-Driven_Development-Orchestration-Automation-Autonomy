from __future__ import annotations

import json
import sqlite3
from contextlib import contextmanager
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Optional, Union

from .models import ClassificationResult, IncomingWhatsAppEvent


SCHEMA_SQL = """
CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id TEXT NOT NULL,
  idempotency_key TEXT NOT NULL UNIQUE,
  payload_json TEXT NOT NULL,
  group_id TEXT NOT NULL,
  sender_id TEXT NOT NULL,
  sender_role TEXT,
  message_text TEXT NOT NULL,
  received_at TEXT NOT NULL,
  classification_label TEXT,
  classification_confidence REAL,
  needs_clarification INTEGER NOT NULL DEFAULT 0,
  task_id INTEGER,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  client TEXT,
  summary TEXT NOT NULL,
  context TEXT NOT NULL,
  owner TEXT,
  priority TEXT NOT NULL,
  suggested_due_at TEXT,
  status TEXT NOT NULL,
  closed_at TEXT,
  source_message_id INTEGER NOT NULL,
  source_event_id TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(source_message_id) REFERENCES messages(id)
);

CREATE TABLE IF NOT EXISTS task_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  task_id INTEGER NOT NULL,
  event_type TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(task_id) REFERENCES tasks(id)
);

CREATE TABLE IF NOT EXISTS discord_dispatches (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  task_id INTEGER NOT NULL,
  guild_id TEXT NOT NULL,
  channel_id TEXT NOT NULL,
  message_id TEXT,
  toolkit TEXT NOT NULL,
  attempt INTEGER NOT NULL,
  status TEXT NOT NULL,
  error TEXT,
  retry_after_seconds REAL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(task_id) REFERENCES tasks(id)
);

CREATE TABLE IF NOT EXISTS discord_inbound_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  idempotency_key TEXT NOT NULL UNIQUE,
  payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS report_runs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  report_type TEXT NOT NULL,
  status TEXT NOT NULL,
  attempt INTEGER NOT NULL,
  error TEXT,
  metadata_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS dead_letters (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category TEXT NOT NULL,
  reference_id TEXT,
  error TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  retry_attempts INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
"""


@dataclass
class ExistingMessage:
    id: int
    task_id: Optional[int]


@dataclass
class ExistingInboundDiscordEvent:
    id: int


class Database:
    def __init__(self, path: str):
        self.path = path
        Path(path).parent.mkdir(parents=True, exist_ok=True)
        self._init_schema()

    @contextmanager
    def connection(self):
        conn = sqlite3.connect(self.path)
        conn.row_factory = sqlite3.Row
        try:
            yield conn
            conn.commit()
        except Exception:
            conn.rollback()
            raise
        finally:
            conn.close()

    def _init_schema(self) -> None:
        with self.connection() as conn:
            conn.executescript(SCHEMA_SQL)

    def insert_message_if_new(self, event: IncomingWhatsAppEvent, idempotency_key: str) -> Union[ExistingMessage, int]:
        payload = event.model_dump(mode="json")
        payload["raw"] = event.raw
        now_iso = datetime.now(timezone.utc).isoformat()

        with self.connection() as conn:
            try:
                cursor = conn.execute(
                    """
                    INSERT INTO messages (
                      event_id, idempotency_key, payload_json, group_id, sender_id,
                      sender_role, message_text, received_at, created_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        event.event_id,
                        idempotency_key,
                        json.dumps(payload, ensure_ascii=True),
                        event.group_id,
                        event.sender_id,
                        event.sender_role,
                        event.text,
                        event.timestamp.isoformat(),
                        now_iso,
                    ),
                )
                return int(cursor.lastrowid)
            except sqlite3.IntegrityError:
                row = conn.execute(
                    "SELECT id, task_id FROM messages WHERE idempotency_key = ?",
                    (idempotency_key,),
                ).fetchone()
                if row is None:
                    raise
                return ExistingMessage(id=int(row["id"]), task_id=row["task_id"])

    def update_message_classification(
        self,
        message_id: int,
        classification: ClassificationResult,
        needs_clarification: bool,
        task_id: Optional[int],
    ) -> None:
        with self.connection() as conn:
            conn.execute(
                """
                UPDATE messages
                SET classification_label = ?,
                    classification_confidence = ?,
                    needs_clarification = ?,
                    task_id = ?
                WHERE id = ?
                """,
                (
                    classification.label,
                    classification.confidence,
                    int(needs_clarification),
                    task_id,
                    message_id,
                ),
            )

    def create_task(
        self,
        message_id: int,
        event: IncomingWhatsAppEvent,
        classification: ClassificationResult,
    ) -> int:
        context = f"group={event.group_id}; sender={event.sender_id}; text={event.text}"
        due_at = classification.suggested_due_at.isoformat() if classification.suggested_due_at else None

        with self.connection() as conn:
            cur = conn.execute(
                """
                INSERT INTO tasks (
                  client, summary, context, owner, priority, suggested_due_at,
                  status, source_message_id, source_event_id
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    event.client,
                    classification.summary,
                    context,
                    None,
                    classification.priority,
                    due_at,
                    "aberto",
                    message_id,
                    event.event_id,
                ),
            )
            task_id = int(cur.lastrowid)
            task_event_payload = {
                "source_message_id": message_id,
                "source_event_id": event.event_id,
                "idempotency_key": event.idempotency_key or event.event_id,
            }
            conn.execute(
                "INSERT INTO task_events (task_id, event_type, payload_json) VALUES (?, ?, ?)",
                (task_id, "task_created", json.dumps(task_event_payload, ensure_ascii=True)),
            )
            return task_id

    def create_task_event(self, task_id: int, event_type: str, payload: dict[str, Any]) -> int:
        with self.connection() as conn:
            cur = conn.execute(
                "INSERT INTO task_events (task_id, event_type, payload_json) VALUES (?, ?, ?)",
                (task_id, event_type, json.dumps(payload, ensure_ascii=True)),
            )
            return int(cur.lastrowid)

    def get_task(self, task_id: int) -> Optional[sqlite3.Row]:
        with self.connection() as conn:
            return conn.execute("SELECT * FROM tasks WHERE id = ?", (task_id,)).fetchone()

    def update_task_status(self, task_id: int, status: str, closed_at: Optional[str] = None) -> None:
        with self.connection() as conn:
            conn.execute(
                "UPDATE tasks SET status = ?, closed_at = ? WHERE id = ?",
                (status, closed_at, task_id),
            )

    def create_discord_dispatch_log(
        self,
        *,
        task_id: int,
        guild_id: str,
        channel_id: str,
        message_id: Optional[str],
        toolkit: str,
        attempt: int,
        status: str,
        error: Optional[str],
        retry_after_seconds: Optional[float],
    ) -> None:
        with self.connection() as conn:
            conn.execute(
                """
                INSERT INTO discord_dispatches (
                  task_id, guild_id, channel_id, message_id, toolkit,
                  attempt, status, error, retry_after_seconds
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    task_id,
                    guild_id,
                    channel_id,
                    message_id,
                    toolkit,
                    attempt,
                    status,
                    error,
                    retry_after_seconds,
                ),
            )

    def insert_discord_inbound_if_new(
        self, idempotency_key: str, payload: dict[str, Any]
    ) -> Union[ExistingInboundDiscordEvent, int]:
        with self.connection() as conn:
            try:
                cur = conn.execute(
                    "INSERT INTO discord_inbound_events (idempotency_key, payload_json) VALUES (?, ?)",
                    (idempotency_key, json.dumps(payload, ensure_ascii=True)),
                )
                return int(cur.lastrowid)
            except sqlite3.IntegrityError:
                row = conn.execute(
                    "SELECT id FROM discord_inbound_events WHERE idempotency_key = ?",
                    (idempotency_key,),
                ).fetchone()
                if row is None:
                    raise
                return ExistingInboundDiscordEvent(id=int(row["id"]))

    def count_rows(self, table: str) -> int:
        with self.connection() as conn:
            row = conn.execute(f"SELECT COUNT(*) AS n FROM {table}").fetchone()
            return int(row["n"]) if row else 0

    def get_message(self, message_id: int) -> Optional[sqlite3.Row]:
        with self.connection() as conn:
            return conn.execute("SELECT * FROM messages WHERE id = ?", (message_id,)).fetchone()

    def list_task_events(self, task_id: int) -> list[sqlite3.Row]:
        with self.connection() as conn:
            return conn.execute(
                "SELECT * FROM task_events WHERE task_id = ? ORDER BY id ASC",
                (task_id,),
            ).fetchall()

    def list_active_tasks(self) -> list[sqlite3.Row]:
        with self.connection() as conn:
            return conn.execute(
                """
                SELECT *
                FROM tasks
                WHERE status IN ('aberto', 'em_execucao', 'aguardando_confirmacao_cliente', 'bloqueado')
                ORDER BY id ASC
                """
            ).fetchall()

    def list_waiting_confirmation_tasks(self) -> list[sqlite3.Row]:
        with self.connection() as conn:
            return conn.execute(
                """
                SELECT *
                FROM tasks
                WHERE status = 'aguardando_confirmacao_cliente'
                ORDER BY id ASC
                """
            ).fetchall()

    def list_tasks(self, client: Optional[str] = None) -> list[sqlite3.Row]:
        with self.connection() as conn:
            if client:
                return conn.execute(
                    "SELECT * FROM tasks WHERE client = ? ORDER BY id ASC",
                    (client,),
                ).fetchall()
            return conn.execute("SELECT * FROM tasks ORDER BY id ASC").fetchall()

    def create_report_run(
        self,
        *,
        report_type: str,
        status: str,
        attempt: int,
        error: Optional[str],
        metadata: dict[str, Any],
    ) -> None:
        with self.connection() as conn:
            conn.execute(
                """
                INSERT INTO report_runs (report_type, status, attempt, error, metadata_json)
                VALUES (?, ?, ?, ?, ?)
                """,
                (report_type, status, attempt, error, json.dumps(metadata, ensure_ascii=True)),
            )

    def create_dead_letter(
        self,
        *,
        category: str,
        reference_id: Optional[str],
        error: str,
        payload: dict[str, Any],
        retry_attempts: int,
    ) -> None:
        with self.connection() as conn:
            conn.execute(
                """
                INSERT INTO dead_letters (category, reference_id, error, payload_json, retry_attempts)
                VALUES (?, ?, ?, ?, ?)
                """,
                (
                    category,
                    reference_id,
                    error,
                    json.dumps(payload, ensure_ascii=True),
                    retry_attempts,
                ),
            )
