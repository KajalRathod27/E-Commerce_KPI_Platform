from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from typing import Optional
import queries

app = FastAPI(title="E-Commerce Analytics API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {"message": "E-Commerce Analytics API is running ✅"}


@app.get("/api/kpis")
def kpis(
    start: Optional[str] = Query(None),
    end:   Optional[str] = Query(None),
    category: Optional[str] = Query(None),
):
    return queries.get_kpis(start, end, category)


@app.get("/api/revenue-trend")
def revenue_trend(
    start: Optional[str] = Query(None),
    end:   Optional[str] = Query(None),
    category: Optional[str] = Query(None),
):
    return queries.get_revenue_trend(start, end, category)


@app.get("/api/category-breakdown")
def category_breakdown(
    start: Optional[str] = Query(None),
    end:   Optional[str] = Query(None),
):
    return queries.get_category_breakdown(start, end)


@app.get("/api/funnel")
def funnel():
    return queries.get_funnel()


@app.get("/api/rfm")
def rfm():
    return queries.get_rfm()


@app.get("/api/rfm-summary")
def rfm_summary():
    return queries.get_rfm_summary()


@app.get("/api/cohort")
def cohort():
    return queries.get_cohort()


@app.get("/api/top-products")
def top_products(limit: int = Query(10, ge=1, le=50)):
    return queries.get_top_products(limit)


@app.get("/api/daily-orders")
def daily_orders():
    return queries.get_daily_orders()


@app.get("/api/city-distribution")
def city_distribution():
    return queries.get_city_distribution()


@app.get("/api/order-status")
def order_status():
    return queries.get_order_status()


@app.get("/api/revenue-by-weekday")
def revenue_by_weekday():
    return queries.get_revenue_by_weekday()
