from __future__ import annotations

import os
import sqlite3
from pathlib import Path


def main() -> None:
    db_path = os.getenv("DB_PATH", "./data/client_group_manager.db")
    migration_path = Path(__file__).resolve().parent.parent / "migrations" / "001_init.sql"

    Path(db_path).parent.mkdir(parents=True, exist_ok=True)
    sql = migration_path.read_text(encoding="utf-8")

    conn = sqlite3.connect(db_path)
    try:
        conn.executescript(sql)
        conn.commit()
    finally:
        conn.close()

    print(f"migration_applied db_path={db_path}")


if __name__ == "__main__":
    main()
