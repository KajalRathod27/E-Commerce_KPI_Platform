import sqlite3
import os

DB_PATH = os.getenv("DB_PATH", "ecommerce.db")


def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row   # rows behave like dicts
    return conn
