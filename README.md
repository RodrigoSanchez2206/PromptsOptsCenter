Prompt Ops Center

Prompt Ops Center is a lightweight, clean, and fast web application designed to organize, store, and manage prompts and AI agents in a structured way.

It provides a simple environment to centralize prompt workflows, experiment with agents, and maintain an organized repository of AI logic.

✨ Features

🧠 Store and manage AI prompts

🤖 Organize agents with structured configurations

⚡ Fast and minimal interface

🗂 Clean workspace layout

🐳 Fully containerized (Docker)

🐘 PostgreSQL database integration

🏗 Architecture

Prompt Ops Center runs using Docker and includes:

Application Server (Node / backend service)

PostgreSQL Database

Docker Compose orchestration

Everything runs in isolated containers for easy setup and portability.

🐳 Running the Project (Docker Setup)
✅ Prerequisites

Make sure you have installed:

Docker

Docker Compose (or Docker Desktop)

Verify installation:

docker --version
docker compose version
⚙️ Environment Configuration

Create a .env file in the root of the project:

# App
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

Important: Use db as the host. This matches the Docker Compose service name.

🚀 Start the Application

From the root directory:

docker compose up --build

This will:

Build the application image

Start PostgreSQL

Start the server

Expose the app on:

http://localhost:3000
🛑 Stop the Application
docker compose down

To remove database data (reset everything):

docker compose down -v

⚠️ This deletes all stored prompts and agents.
