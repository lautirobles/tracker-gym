# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary user today: the owner, training at the gym and logging weights and sets between series on their phone (mobile web, one hand, gym conditions). Planning and reviewing history may happen on any device. Other people may use it later, so the product should not assume a single user forever.

## Product Purpose

A personal gym tracker. It lets the user log weights and sets for each week of a training month, keep a monthly history to see progression over time, and configure the month's plan (the exercises and structure they will then log against). Success: logging a set mid-workout is fast, and past months make progress visible.

## Positioning

Built around the monthly plan cycle: the user first configures a month (normally 5 weeks), then logs actual weights and sets against that plan week by week, and reviews each month as a historical record.

## Operating Context

- Main use: on a phone, at the gym, between sets.
- Three areas: day tracker (TrackerDia), monthly history (HistoricoMensual), month planner (PlanificadorMes).
- Interface language: Rioplatense Spanish. Weights in kg.

## Capabilities and Constraints

- Frontend only, inside the `client` folder (React + Vite).
- Data is currently hardcoded. A backend with a database will later serve historical data, so data access should be isolated and replaceable.
- A plan is normally 5 weeks per month.
- Possible future multi-user support (accounts); not in scope now.

## Evidence on Hand

No real testimonials, brand assets or external data. Brief lives in `prompt.txt`.

## Product Principles

- Fast logging beats rich features: the gym is the primary scene.
- The month is the unit: plan, log, then look back.
- History must make progression legible at a glance.
- Hardcoded data today, swappable for an API tomorrow.

## Accessibility & Inclusion

No product-specific requirement established beyond good practice (touch targets and legibility suit gym use).
