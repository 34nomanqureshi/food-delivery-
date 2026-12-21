# CraveDash — Multi-Vendor Food Delivery Platform

A complete full-stack multi-vendor food delivery platform (similar to Swiggy and Zomato) featuring four independent role-based panels (**Customer**, **Restaurant Partner**, **Delivery Partner**, and **Super Admin**) plus a public website.

## Project Structure

- `frontend/` — React.js + Vite + JavaScript + Tailwind CSS + Redux Toolkit + React Hook Form + Yup + Recharts + Vitest + Playwright ([frontend/README.md](frontend/README.md))
- `backend/` — Python + Django + Django REST Framework + SimpleJWT + Django Channels (WebSockets) + MySQL 8+ + Razorpay + drf-spectacular + Pytest + Locust ([backend/README.md](backend/README.md))
- `docs/TESTING_REPORT.md` — Full QA, security, E2E, responsive, and load testing report ([docs/TESTING_REPORT.md](docs/TESTING_REPORT.md))

## Quick Start

1. **Backend:** Copy `backend/.env.example` to `backend/.env`, configure MySQL 8+ (`food_delivery_db`) and integration keys, install `backend/requirements.txt`, run `python manage.py migrate`, and start `daphne -b 0.0.0.0 -p 8000 config.asgi:application`.
2. **Frontend:** Copy `frontend/.env.example` to `frontend/.env`, install dependencies with `npm install`, and run `npm run dev`.
