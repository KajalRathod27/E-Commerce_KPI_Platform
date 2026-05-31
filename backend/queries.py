from database import get_connection


# ── helper ────────────────────────────────────────────────────────────────────
def _rows(sql: str, params: tuple = ()):
    conn = get_connection()
    rows = conn.execute(sql, params).fetchall()
    conn.close()
    return [dict(r) for r in rows]


def _one(sql: str, params: tuple = ()):
    conn = get_connection()
    row = conn.execute(sql, params).fetchone()
    conn.close()
    return dict(row) if row else {}


# ── 1. Top-level KPI cards ─────────────────────────────────────────────────
def get_kpis(start: str = None, end: str = None, category: str = None):
    where, params = _build_filter(start, end, category)
    return _one(f"""
        SELECT
            COUNT(*)                                          AS total_orders,
            ROUND(SUM(revenue), 2)                           AS total_revenue,
            ROUND(AVG(revenue), 2)                           AS avg_order_value,
            COUNT(DISTINCT customer_id)                      AS unique_customers,
            ROUND(
              100.0 * SUM(CASE WHEN status='returned' THEN 1 ELSE 0 END)
              / COUNT(*), 2)                                  AS return_rate
        FROM orders {where}
    """, params)


# ── 2. Revenue trend (monthly) ────────────────────────────────────────────
def get_revenue_trend(start: str = None, end: str = None, category: str = None):
    where, params = _build_filter(start, end, category)
    return _rows(f"""
        SELECT
            strftime('%Y-%m', order_date)  AS month,
            ROUND(SUM(revenue), 2)         AS revenue,
            COUNT(*)                       AS orders,
            COUNT(DISTINCT customer_id)    AS customers
        FROM orders {where}
        GROUP BY month
        ORDER BY month
    """, params)


# ── 3. Revenue by category ────────────────────────────────────────────────
def get_category_breakdown(start: str = None, end: str = None):
    where, params = _build_filter(start, end)
    return _rows(f"""
        SELECT
            category,
            ROUND(SUM(revenue), 2)      AS revenue,
            COUNT(*)                    AS orders,
            ROUND(AVG(revenue), 2)      AS avg_order_value,
            COUNT(DISTINCT customer_id) AS customers
        FROM orders {where}
        GROUP BY category
        ORDER BY revenue DESC
    """, params)


# ── 4. Purchase funnel ────────────────────────────────────────────────────
def get_funnel():
    return _rows("""
        SELECT
            stage,
            COUNT(DISTINCT session_id) AS sessions
        FROM funnel_events
        GROUP BY stage
        ORDER BY CASE stage
            WHEN 'visit'        THEN 1
            WHEN 'product_view' THEN 2
            WHEN 'add_to_cart'  THEN 3
            WHEN 'checkout'     THEN 4
            WHEN 'purchase'     THEN 5
        END
    """)


# ── 5. RFM segmentation ───────────────────────────────────────────────────
def get_rfm():
    return _rows("""
        WITH base AS (
            SELECT
                o.customer_id,
                c.segment,
                CAST(julianday('now') - julianday(MAX(o.order_date)) AS INTEGER) AS recency,
                COUNT(*)              AS frequency,
                ROUND(SUM(o.revenue), 2) AS monetary
            FROM orders o
            JOIN customers c USING(customer_id)
            WHERE o.status = 'completed'
            GROUP BY o.customer_id
        )
        SELECT * FROM base
        ORDER BY monetary DESC
        LIMIT 500
    """)


# ── 6. RFM segment summary ────────────────────────────────────────────────
def get_rfm_summary():
    return _rows("""
        WITH order_stats AS (
            SELECT
                customer_id,
                COUNT(*)             AS cnt,
                SUM(revenue)         AS total,
                MAX(order_date)      AS last_order
            FROM orders
            WHERE status = 'completed'
            GROUP BY customer_id
        ),
        base AS (
            SELECT
                c.segment,
                COUNT(DISTINCT c.customer_id)                          AS customers,
                ROUND(AVG(julianday('now') - julianday(s.last_order)), 1) AS avg_recency,
                ROUND(AVG(s.cnt), 1)                                   AS avg_frequency,
                ROUND(AVG(s.total), 2)                                 AS avg_monetary
            FROM customers c
            JOIN order_stats s ON c.customer_id = s.customer_id
            GROUP BY c.segment
        )
        SELECT * FROM base ORDER BY avg_monetary DESC
    """)

# ── 7. Cohort retention (monthly) ─────────────────────────────────────────
def get_cohort():
    return _rows("""
        WITH first_order AS (
            SELECT
                customer_id,
                strftime('%Y-%m', MIN(order_date)) AS cohort_month,
                MIN(order_date)                    AS first_date
            FROM orders
            GROUP BY customer_id
        ),
        activity AS (
            SELECT
                o.customer_id,
                f.cohort_month,
                (
                    (CAST(strftime('%Y', o.order_date) AS INTEGER)
                     - CAST(strftime('%Y', f.first_date) AS INTEGER)) * 12
                    +
                    (CAST(strftime('%m', o.order_date) AS INTEGER)
                     - CAST(strftime('%m', f.first_date) AS INTEGER))
                ) AS period
            FROM orders o
            JOIN first_order f USING(customer_id)
        )
        SELECT
            cohort_month,
            period,
            COUNT(DISTINCT customer_id) AS customers
        FROM activity
        WHERE period BETWEEN 0 AND 5
        GROUP BY cohort_month, period
        ORDER BY cohort_month, period
    """)

# ── 8. Top products ───────────────────────────────────────────────────────
def get_top_products(limit: int = 10):
    return _rows("""
        SELECT
            product,
            category,
            COUNT(*)              AS orders,
            ROUND(SUM(revenue),2) AS revenue,
            ROUND(AVG(revenue),2) AS avg_price
        FROM orders
        WHERE status = 'completed'
        GROUP BY product, category
        ORDER BY revenue DESC
        LIMIT ?
    """, (limit,))


# ── 9. Daily orders (last 30 days) ────────────────────────────────────────
def get_daily_orders():
    return _rows("""
        SELECT
            order_date          AS date,
            COUNT(*)            AS orders,
            ROUND(SUM(revenue), 2) AS revenue
        FROM orders
        WHERE order_date >= date('now', '-30 days')
        GROUP BY order_date
        ORDER BY order_date
    """)


# ── 10. Customer city distribution ────────────────────────────────────────
def get_city_distribution():
    return _rows("""
        SELECT
            c.city,
            COUNT(DISTINCT o.customer_id) AS customers,
            ROUND(SUM(o.revenue), 2)      AS revenue
        FROM orders o
        JOIN customers c USING(customer_id)
        GROUP BY c.city
        ORDER BY revenue DESC
        LIMIT 15
    """)


# ── 11. Order status breakdown ────────────────────────────────────────────
def get_order_status():
    return _rows("""
        SELECT
            status,
            COUNT(*)              AS count,
            ROUND(SUM(revenue),2) AS revenue
        FROM orders
        GROUP BY status
    """)


# ── 12. Revenue by weekday ────────────────────────────────────────────────
def get_revenue_by_weekday():
    return _rows("""
        SELECT
            CASE strftime('%w', order_date)
                WHEN '0' THEN 'Sun' WHEN '1' THEN 'Mon'
                WHEN '2' THEN 'Tue' WHEN '3' THEN 'Wed'
                WHEN '4' THEN 'Thu' WHEN '5' THEN 'Fri'
                ELSE 'Sat'
            END                   AS weekday,
            strftime('%w', order_date) AS dow_num,
            COUNT(*)              AS orders,
            ROUND(AVG(revenue),2) AS avg_revenue
        FROM orders
        GROUP BY dow_num
        ORDER BY dow_num
    """)


# ── helper: build WHERE clause ────────────────────────────────────────────
def _build_filter(start=None, end=None, category=None):
    clauses, params = [], []
    if start:
        clauses.append("order_date >= ?")
        params.append(start)
    if end:
        clauses.append("order_date <= ?")
        params.append(end)
    if category and category != "All":
        clauses.append("category = ?")
        params.append(category)
    where = ("WHERE " + " AND ".join(clauses)) if clauses else ""
    return where, tuple(params)
