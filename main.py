from fastapi import FastAPI, Depends
from sqlmodel import SQLModel, Field, Session, create_engine, select
from datetime import datetime
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# CORS (важно!)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

engine = create_engine("sqlite:///database.db")


class Vibe(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    content: str
    created_at: datetime = Field(default_factory=datetime.utcnow)
    likes: int = 0


def get_session():
    with Session(engine) as session:
        yield session


@app.on_event("startup")
def on_startup():
    SQLModel.metadata.create_all(engine)


@app.get("/api/vibes")
def get_vibes(session: Session = Depends(get_session)):
    statement = select(Vibe).order_by(Vibe.created_at.desc())
    return session.exec(statement).all()


@app.post("/api/vibes")
def create_vibe(vibe: Vibe, session: Session = Depends(get_session)):
    session.add(vibe)
    session.commit()
    session.refresh(vibe)
    return vibe


@app.patch("/api/vibes/{vibe_id}/like")
def like_vibe(vibe_id: int, session: Session = Depends(get_session)):
    vibe = session.get(Vibe, vibe_id)
    if not vibe:
        return {"error": "Not found"}

    vibe.likes += 1
    session.commit()
    return vibe