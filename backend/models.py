from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base

class User(Base):
  __tablename__ = "users"

  id = Column(Integer,primary_key = True,index = True)
  name = Column(String,nullable = False)
  email = Column(String , unique = True , index = True , nullable = False)
  password = Column(String , nullable = False)
  created_at = Column(DateTime , default = datetime.utcnow)

class AnalysisHistory(Base):
    __tablename__ = "analysis_history"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    filename = Column(String, nullable=False)
    job_description = Column(String, nullable=False)
    ats_score = Column(Integer, nullable=False)
    analysis_json = Column(JSON, nullable=False)

    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User")

