from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
from app import models
from app.routes import auth_routes, ticket_routes, comment_routes, dashboard_routes

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Help Desk Ticketing System")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_routes.router)
app.include_router(ticket_routes.router)
app.include_router(comment_routes.router)
app.include_router(dashboard_routes.router)


@app.get("/")
def root():
    return {"message": "Help Desk Ticketing System API is running"}