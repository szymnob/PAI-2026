# FinFlow

FinFlow to prosta aplikacja webowa do zarzadzania budzetem osobistym. Uzytkownik moze tworzyc kategorie budzetowe, dodawac przychody i wydatki, edytowac transakcje, filtrowac historie oraz obserwowac podsumowanie miesieczne.

## Co robi aplikacja

- rejestracja i logowanie uzytkownika,
- obsluga sesji przez token JWT,
- tworzenie i edycja kategorii budzetowych,
- dodawanie, edycja i usuwanie transakcji,
- filtrowanie transakcji po kategorii, typie i zakresie dat,
- podsumowanie przychodow, wydatkow, salda i liczby transakcji,
- porownanie aktualnego miesiaca z poprzednim,
- wykresy i paski postepu dla budzetow.

## Architektura

Projekt jest podzielony na trzy glowne warstwy:

```text
Frontend React + Vite
        |
        | REST API / JWT
        v
Backend FastAPI
        |
        | SQLAlchemy / Alembic
        v
PostgreSQL
```

### Frontend

Frontend znajduje sie w katalogu `frontend/`. Jest zbudowany w React, TypeScript i Vite. Odpowiada za widoki logowania, dashboard, formularze, tabele, filtrowanie oraz komunikacje z API przez Axios.

Najwazniejsze katalogi:

- `frontend/src/pages` - strony aplikacji,
- `frontend/src/components` - komponenty dashboardu,
- `frontend/src/context` - stan autoryzacji i ochrona tras,
- `frontend/src/services` - klient API.

### Backend

Backend znajduje sie w katalogu `backend/`. Jest zbudowany w FastAPI i udostepnia REST API dla autoryzacji, kategorii oraz transakcji. Do walidacji danych uzywa Pydantic, a do dostepu do bazy SQLAlchemy.

Najwazniejsze katalogi:

- `backend/app/api/routes` - endpointy API,
- `backend/app/models` - modele bazy danych,
- `backend/app/schemas` - schematy Pydantic,
- `backend/app/core` - konfiguracja i autoryzacja,
- `backend/alembic` - migracje bazy danych.

### Baza danych

Dane sa przechowywane w PostgreSQL. Schemat bazy obejmuje uzytkownikow, kategorie budzetowe i transakcje. Migracje sa obslugiwane przez Alembic.

## Wykorzystane technologie

- React
- TypeScript
- Vite
- Axios
- Recharts
- FastAPI
- SQLAlchemy
- Pydantic
- Alembic
- PostgreSQL
- JWT
- Docker Compose

## Uruchomienie

Wymagany jest Docker oraz Docker Compose.

```bash
docker compose up --build
```

Po uruchomieniu:

- frontend: `http://localhost:3000`
- backend API: `http://localhost:8000`

## Dane testowe

Domyslne konto testowe:

```text
Email: user@example.com
Haslo: password123
```

## Zatrzymanie aplikacji

```bash
docker compose down
```

Usuniecie kontenerow razem z wolumenem bazy danych:

```bash
docker compose down -v
```

## Najwazniejsze endpointy API

Autoryzacja:

- `POST /auth/register`
- `POST /auth/login`

Kategorie:

- `GET /categories`
- `POST /categories`
- `PUT /categories/{id}`
- `DELETE /categories/{id}`

Transakcje:

- `GET /transactions`
- `POST /transactions`
- `PUT /transactions/{id}`
- `DELETE /transactions/{id}`

## Struktura projektu

```text
PAI-2026/
+-- backend/
|   +-- app/
|   +-- alembic/
|   +-- scripts/
|   +-- Dockerfile
|   +-- requirements.txt
+-- frontend/
|   +-- src/
|   +-- Dockerfile
|   +-- package.json
+-- docker-compose.yml
+-- README.md
```
