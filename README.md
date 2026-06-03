# Cloud-Based Help Desk Ticketing System

A full-stack IT help desk ticketing platform where users can submit support tickets, admins/agents can assign tickets, update statuses, add comments, and view dashboard analytics.

## Tech Stack

- Frontend: React, Vite, React Router, Axios
- Backend: FastAPI, SQLAlchemy, JWT Authentication
- Database: PostgreSQL
- Deployment/DevOps: Docker Compose

## Features

- User registration and login
- JWT authentication
- Role-based access control: USER, AGENT, ADMIN
- Create and view support tickets
- Filter tickets by status, priority, and category
- Ticket assignment to agents/admins
- Ticket status workflow: OPEN, IN_PROGRESS, RESOLVED, CLOSED
- Ticket comments
- Activity history logs
- Admin dashboard with ticket analytics

## Project Structure

```txt
helpdesk-ticketing-system/
├── backend/
│   ├── app/
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   └── package.json
├── docker-compose.yml
├── .gitignore
└── README.md