from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas, auth

router = APIRouter(
    prefix="/tickets",
    tags=["Tickets"]
)


@router.post("/", response_model=schemas.TicketResponse)
def create_ticket(
    ticket_data: schemas.TicketCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    allowed_priorities = ["LOW", "MEDIUM", "HIGH", "URGENT"]

    if ticket_data.priority not in allowed_priorities:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid priority. Use LOW, MEDIUM, HIGH, or URGENT."
        )

    new_ticket = models.Ticket(
        title=ticket_data.title,
        description=ticket_data.description,
        category=ticket_data.category,
        priority=ticket_data.priority,
        status="OPEN",
        created_by_id=current_user.id
    )

    db.add(new_ticket)
    db.commit()
    db.refresh(new_ticket)

    activity = models.ActivityLog(
        action=f"Ticket created by {current_user.full_name}",
        ticket_id=new_ticket.id,
        user_id=current_user.id
    )

    db.add(activity)
    db.commit()

    return new_ticket


@router.get("/", response_model=list[schemas.TicketResponse])
def get_tickets(
    status: str | None = None,
    priority: str | None = None,
    category: str | None = None,
    assigned_to_id: int | None = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    query = db.query(models.Ticket)

    if current_user.role not in ["ADMIN", "AGENT"]:
        query = query.filter(models.Ticket.created_by_id == current_user.id)

    if status:
        query = query.filter(models.Ticket.status == status)

    if priority:
        query = query.filter(models.Ticket.priority == priority)

    if category:
        query = query.filter(models.Ticket.category == category)

    if assigned_to_id:
        query = query.filter(models.Ticket.assigned_to_id == assigned_to_id)

    return query.order_by(models.Ticket.created_at.desc()).all()


@router.get("/{ticket_id}", response_model=schemas.TicketDetailResponse)
def get_ticket_by_id(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    ticket = db.query(models.Ticket).filter(
        models.Ticket.id == ticket_id
    ).first()

    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ticket not found"
        )

    if current_user.role not in ["ADMIN", "AGENT"] and ticket.created_by_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to view this ticket"
        )

    return ticket


@router.put("/{ticket_id}", response_model=schemas.TicketResponse)
def update_ticket(
    ticket_id: int,
    ticket_data: schemas.TicketUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.require_admin_or_agent)
):
    ticket = db.query(models.Ticket).filter(
        models.Ticket.id == ticket_id
    ).first()

    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ticket not found"
        )

    changes = []
    
    allowed_statuses = ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"]
    allowed_priorities = ["LOW", "MEDIUM", "HIGH", "URGENT"]

    if ticket_data.status is not None and ticket_data.status not in allowed_statuses:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST,detail="Invalid status. Use OPEN, IN_PROGRESS, RESOLVED, or CLOSED.")

    if ticket_data.priority is not None and ticket_data.priority not in allowed_priorities:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST,detail="Invalid priority. Use LOW, MEDIUM, HIGH, or URGENT.")

    if ticket_data.title is not None:
        ticket.title = ticket_data.title
        changes.append("title updated")

    if ticket_data.description is not None:
        ticket.description = ticket_data.description
        changes.append("description updated")

    if ticket_data.category is not None:
        ticket.category = ticket_data.category
        changes.append("category updated")

    if ticket_data.priority is not None:
        ticket.priority = ticket_data.priority
        changes.append(f"priority changed to {ticket_data.priority}")

    if ticket_data.status is not None:
        ticket.status = ticket_data.status
        changes.append(f"status changed to {ticket_data.status}")

        if ticket_data.status == "RESOLVED":
            ticket.resolved_at = datetime.utcnow()

    if ticket_data.assigned_to_id is not None:
        assigned_user = db.query(models.User).filter(
            models.User.id == ticket_data.assigned_to_id
        ).first()

        if not assigned_user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Assigned user not found"
            )

        ticket.assigned_to_id = ticket_data.assigned_to_id
        changes.append(f"ticket assigned to {assigned_user.full_name}")

    ticket.updated_at = datetime.utcnow()

    db.commit()
    db.refresh(ticket)

    if changes:
        activity = models.ActivityLog(
            action=f"{current_user.full_name}: " + ", ".join(changes),
            ticket_id=ticket.id,
            user_id=current_user.id
        )

        db.add(activity)
        db.commit()

    return ticket