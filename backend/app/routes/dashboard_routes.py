from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import timedelta

from app.database import get_db
from app import models, auth

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"]
)


@router.get("/stats")
def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.require_admin_or_agent)
):
    total_tickets = db.query(models.Ticket).count()

    open_tickets = db.query(models.Ticket).filter(
        models.Ticket.status == "OPEN"
    ).count()

    in_progress_tickets = db.query(models.Ticket).filter(
        models.Ticket.status == "IN_PROGRESS"
    ).count()

    resolved_tickets = db.query(models.Ticket).filter(
        models.Ticket.status == "RESOLVED"
    ).count()

    closed_tickets = db.query(models.Ticket).filter(
        models.Ticket.status == "CLOSED"
    ).count()

    resolved_items = db.query(models.Ticket).filter(
        models.Ticket.resolved_at.isnot(None)
    ).all()

    if resolved_items:
        total_resolution_time = sum(
            [
                ticket.resolved_at - ticket.created_at
                for ticket in resolved_items
            ],
            timedelta()
        )

        average_resolution_time = total_resolution_time / len(resolved_items)
        average_resolution_hours = round(
            average_resolution_time.total_seconds() / 3600,
            2
        )
    else:
        average_resolution_hours = 0

    return {
        "total_tickets": total_tickets,
        "open_tickets": open_tickets,
        "in_progress_tickets": in_progress_tickets,
        "resolved_tickets": resolved_tickets,
        "closed_tickets": closed_tickets,
        "average_resolution_hours": average_resolution_hours
    }


@router.get("/tickets-by-status")
def get_tickets_by_status(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.require_admin_or_agent)
):
    results = db.query(
        models.Ticket.status,
        func.count(models.Ticket.id)
    ).group_by(models.Ticket.status).all()

    return [
        {
            "status": status,
            "count": count
        }
        for status, count in results
    ]


@router.get("/tickets-by-priority")
def get_tickets_by_priority(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.require_admin_or_agent)
):
    results = db.query(
        models.Ticket.priority,
        func.count(models.Ticket.id)
    ).group_by(models.Ticket.priority).all()

    return [
        {
            "priority": priority,
            "count": count
        }
        for priority, count in results
    ]


@router.get("/tickets-by-agent")
def get_tickets_by_agent(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.require_admin_or_agent)
):
    results = db.query(
        models.User.full_name,
        func.count(models.Ticket.id)
    ).join(
        models.Ticket,
        models.Ticket.assigned_to_id == models.User.id
    ).group_by(
        models.User.full_name
    ).all()

    return [
        {
            "agent": full_name,
            "count": count
        }
        for full_name, count in results
    ]