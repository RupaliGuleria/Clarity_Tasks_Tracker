# Clarity Todo

## Purpose
Clarity Todo is a fast, minimal task manager focused on quick capture, clear status, and simple completion. It provides an API with a lightweight HTML/CSS/JS UI, stored locally via an H2 file database.

## Status Definitions
- `SCHEDULED`: Not open yet, but in the list.
- `IN_PROGRESS`: Open and being worked on.
- `COMPLETED`: Closed and done.

## Features
- Create, edit, delete tasks
- Status updates (`SCHEDULED`, `IN_PROGRESS`, `COMPLETED`)
- Due dates and priorities
- Search by title
- Reorder list sections (Scheduled / In progress / Completed)
- Light/Dark mode + high contrast mode
- Request tracing with `X-Trace-Id`
- Hourly log rotation with 1-hour TTL

## Run Locally
Requirements:
- Java 21
- Maven

Commands:
```bash
mvn spring-boot:run
```

Open:
- UI: `http://localhost:8080`
- H2 Console: `http://localhost:8080/h2-console`

H2 JDBC URL:
```
jdbc:h2:file:./data/todo
```

## Logs
Logs are written to `logs/` with hourly rotation and 1-hour retention.
Each request includes a `traceId` in logs and response headers.
