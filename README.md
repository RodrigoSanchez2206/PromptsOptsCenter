#  Prompt Ops Center

![Docker](https://img.shields.io/badge/Docker-Containerized-blue)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-336791)
![Node.js](https://img.shields.io/badge/Node.js-Backend-339933)

Prompt Ops Center is a lightweight, fast, and clean web application designed to organize and manage AI prompts and agents in a structured way.

It provides a centralized environment to store reusable prompts, configure AI agents, and maintain an organized prompt engineering workflow.

---

##  Features

- 🧠 Store and manage AI prompts  
- 🤖 Organize AI agents with structured configurations  
- 🗂 Clean and minimal interface  
- ⚡ Lightweight backend architecture  
- 🐳 Fully containerized using Docker  
- 🐘 PostgreSQL database integration  

---

##  Architecture

Prompt Ops Center runs entirely inside Docker containers and includes:

- **App Server** (Node-based backend service)  
- **PostgreSQL Database**  
- **Docker Compose** for orchestration  

This ensures portability, reproducibility, and environment consistency across machines.

---

## 🐳 Running the Project (Docker Setup)

### Prerequisites

Make sure you have installed:

- Docker  
- Docker Compose (or Docker Desktop)

Verify installation:

```bash
docker --version
docker compose version
```

---

## ⚙️ Environment Configuration

Create a `.env` file in the root directory:

```env
# Application
PORT=3000
NODE_ENV=development

# PostgreSQL
POSTGRES_HOST=db
POSTGRES_PORT=5432
POSTGRES_DB=promptops
POSTGRES_USER=promptuser
POSTGRES_PASSWORD=promptpassword

# Database connection string
DATABASE_URL=postgresql://promptuser:promptpassword@db:5432/promptops
```

> Important: The database host must be `db`, which matches the Docker Compose service name.

---

## 🚀 Start the Application

From the project root directory, run:

```bash
docker compose up --build
```

This will:

- Build the application image  
- Start the PostgreSQL container  
- Start the backend server  
- Expose the application at:

```
http://localhost:3000
```

---

## 🛑 Stop the Application

To stop containers:

```bash
docker compose down
```

To completely reset the database (⚠ deletes all data):

```bash
docker compose down -v
```

---

## 🧪 Useful Commands

### View logs

```bash
docker compose logs -f
```

### Rebuild containers from scratch

```bash
docker compose up --build --force-recreate
```

### Access the running app container

```bash
docker compose exec app sh
```

### Access PostgreSQL inside container

```bash
docker compose exec db psql -U promptuser -d promptops
```

---

## 📂 Project Structure

```
prompt-ops-center/
│
├── Dockerfile
├── docker-compose.yml
├── .env
├── src/
├── package.json
└── README.md
```

---

## 🎯 Purpose

Prompt Ops Center was built to:

- Centralize prompt engineering workflows  
- Maintain a structured repository of reusable AI prompts  
- Manage multiple AI agents cleanly  
- Provide a scalable backend foundation  
- Keep prompt operations simple, fast, and organized  

---

## 👨‍💻 Author

Rodrigo Sánchez Nava  
Computer Science  
Mexico City  
