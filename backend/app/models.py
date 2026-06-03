from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime

from app.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)

    full_name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)

    # Roles: USER, AGENT, ADMIN
    role = Column(String(20), default="USER")

    created_at = Column(DateTime, default=datetime.utcnow)

    tickets_created = relationship(
        "Ticket",
        back_populates="creator",
        foreign_keys="Ticket.created_by_id"
    )

    tickets_assigned = relationship(
        "Ticket",
        back_populates="assignee",
        foreign_keys="Ticket.assigned_to_id"
    )

    comments = relationship("Comment", back_populates="author")
    activity_logs = relationship("ActivityLog", back_populates="user")


class Ticket(Base):
    __tablename__ = "tickets"

    id = Column(Integer, primary_key=True, index=True)

    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=False)

    # Example categories: Hardware, Software, Network, Account, Other
    category = Column(String(100), nullable=True)

    # Priorities: LOW, MEDIUM, HIGH, URGENT
    priority = Column(String(20), default="MEDIUM")

    # Statuses: OPEN, IN_PROGRESS, RESOLVED, CLOSED
    status = Column(String(30), default="OPEN")

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow)
    resolved_at = Column(DateTime, nullable=True)

    created_by_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    assigned_to_id = Column(Integer, ForeignKey("users.id"), nullable=True)

    creator = relationship(
        "User",
        back_populates="tickets_created",
        foreign_keys=[created_by_id]
    )

    assignee = relationship(
        "User",
        back_populates="tickets_assigned",
        foreign_keys=[assigned_to_id]
    )

    comments = relationship("Comment", back_populates="ticket")
    activity_logs = relationship("ActivityLog", back_populates="ticket")


class Comment(Base):
    __tablename__ = "comments"

    id = Column(Integer, primary_key=True, index=True)

    content = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    ticket_id = Column(Integer, ForeignKey("tickets.id"), nullable=False)
    author_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    ticket = relationship("Ticket", back_populates="comments")
    author = relationship("User", back_populates="comments")


class ActivityLog(Base):
    __tablename__ = "activity_logs"

    id = Column(Integer, primary_key=True, index=True)

    action = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    ticket_id = Column(Integer, ForeignKey("tickets.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)

    ticket = relationship("Ticket", back_populates="activity_logs")
    user = relationship("User", back_populates="activity_logs")