from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
DATABASE_URL = "sqlite:///./expense_tracker.db"


#create-engine

engine = create_engine(
    DATABASE_URL, 
    connect_args={"check_same_thread": False}
)

#sessional
LocalSession = sessionmaker(
    autocommit=False, 
    autoflush=False, 
    bind=engine
)

#dependency

def get_db():
    db = LocalSession()
    try:
        yield db
    finally:
        db.close()

Base = declarative_base()

