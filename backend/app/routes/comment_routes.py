from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas, auth

router = APIRouter(
    prefix="/tickets",
    tags=["Comments"]
)


@router.post("/{ticket_id}/comments", response_model=schemas.CommentResponse)
def add_comment_to_ticket(
    ticket_id: int,
    comment_data: schemas.CommentCreate,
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
            detail="You do not have permission to comment on this ticket"
        )

    new_comment = models.Comment(
        content=comment_data.content,
        ticket_id=ticket.id,
        author_id=current_user.id
    )

    db.add(new_comment)
    db.commit()
    db.refresh(new_comment)

    activity = models.ActivityLog(
        action=f"Comment added by {current_user.full_name}",
        ticket_id=ticket.id,
        user_id=current_user.id
    )

    db.add(activity)
    db.commit()

    return new_comment


@router.get("/{ticket_id}/comments", response_model=list[schemas.CommentResponse])
def get_ticket_comments(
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
            detail="You do not have permission to view comments on this ticket"
        )

    comments = db.query(models.Comment).filter(
        models.Comment.ticket_id == ticket.id
    ).order_by(models.Comment.created_at.asc()).all()

    return comments