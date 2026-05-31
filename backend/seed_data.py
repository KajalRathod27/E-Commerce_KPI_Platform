import sqlite3
import random
from datetime import datetime, timedelta
from faker import Faker

fake = Faker()
random.seed(42)
Faker.seed(42)

conn = sqlite3.connect("ecommerce.db")
cur = conn.cursor()

cur.executescript("""
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS customers;
DROP TABLE IF EXISTS funnel_events;

CREATE TABLE customers (
    customer_id   TEXT PRIMARY KEY,
    name          TEXT,
    email         TEXT,
    city          TEXT,
    signup_date   TEXT,
    segment       TEXT
);

CREATE TABLE orders (
    order_id      TEXT PRIMARY KEY,
    customer_id   TEXT,
    order_date    TEXT,
    category      TEXT,
    product       TEXT,
    quantity      INTEGER,
    unit_price    REAL,
    revenue       REAL,
    status        TEXT,
    FOREIGN KEY(customer_id) REFERENCES customers(customer_id)
);

CREATE TABLE funnel_events (
    session_id    TEXT,
    customer_id   TEXT,
    stage         TEXT,
    event_date    TEXT
);
""")

CATEGORIES = ["Electronics", "Fashion", "Home & Living", "Beauty", "Sports"]
PRODUCTS = {
    "Electronics":   ["Laptop", "Headphones", "Smartwatch", "Tablet", "Phone"],
    "Fashion":       ["Sneakers", "Jacket", "Dress", "T-Shirt", "Jeans"],
    "Home & Living": ["Sofa", "Lamp", "Pillow", "Rug", "Curtain"],
    "Beauty":        ["Serum", "Moisturizer", "Lipstick", "Perfume", "Sunscreen"],
    "Sports":        ["Yoga Mat", "Dumbbells", "Running Shoes", "Cycle", "Gloves"],
}
PRICE_RANGE = {
    "Electronics":   (800, 80000),
    "Fashion":       (300, 8000),
    "Home & Living": (500, 30000),
    "Beauty":        (150, 3000),
    "Sports":        (200, 15000),
}
SEGMENTS   = ["Champion", "Loyal", "At Risk", "New", "Hibernating"]
STATUSES   = ["completed", "completed", "completed", "returned", "pending"]
FUNNEL_STAGES = ["visit", "product_view", "add_to_cart", "checkout", "purchase"]
DROP_RATES    = [1.0, 0.65, 0.40, 0.25, 0.18]

# ── customers ────────────────────────────────────────────────────────────────
NUM_CUSTOMERS = 1500
customer_ids = []
for _ in range(NUM_CUSTOMERS):
    cid = fake.uuid4()[:12]
    customer_ids.append(cid)
    signup = fake.date_between(start_date="-2y", end_date="today").isoformat()
    cur.execute(
        "INSERT OR IGNORE INTO customers VALUES (?,?,?,?,?,?)",
        (cid, fake.name(), fake.email(),
         fake.city(), signup, random.choice(SEGMENTS))
    )

# ── orders ────────────────────────────────────────────────────────────────────
NUM_ORDERS = 12000
for _ in range(NUM_ORDERS):
    cid  = random.choice(customer_ids)
    cat  = random.choice(CATEGORIES)
    prod = random.choice(PRODUCTS[cat])
    lo, hi = PRICE_RANGE[cat]
    qty  = random.randint(1, 4)
    price = round(random.uniform(lo, hi), 2)
    date = fake.date_between(start_date="-2y", end_date="today").isoformat()
    cur.execute(
        "INSERT OR IGNORE INTO orders VALUES (?,?,?,?,?,?,?,?,?)",
        (fake.uuid4(), cid, date, cat, prod, qty,
         price, round(price * qty, 2), random.choice(STATUSES))
    )

# ── funnel events ─────────────────────────────────────────────────────────────
NUM_SESSIONS = 8000
for _ in range(NUM_SESSIONS):
    sid  = fake.uuid4()[:10]
    cid  = random.choice(customer_ids)
    date = fake.date_between(start_date="-6m", end_date="today").isoformat()
    for stage, drop in zip(FUNNEL_STAGES, DROP_RATES):
        if random.random() <= drop:
            cur.execute(
                "INSERT INTO funnel_events VALUES (?,?,?,?)",
                (sid, cid, stage, date)
            )
        else:
            break

conn.commit()
conn.close()
print("✅  Database seeded: customers, orders, funnel_events")
