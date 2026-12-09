from fastapi import Depends, FastAPI, HTTPException, Response, status
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Matkul

app = FastAPI(title="KRS API - P12")


class MatkulCreate(BaseModel):
    kode: str = Field(..., min_length=1, max_length=12)
    nama: str = Field(..., min_length=1)
    sks: int = Field(..., ge=1, le=6)
    deskripsi: str | None = None


class MatkulUpdate(BaseModel):
    nama: str | None = Field(default=None, min_length=1)
    sks: int | None = Field(default=None, ge=1, le=6)
    deskripsi: str | None = None


class MatkulOut(BaseModel):
    id: int
    kode: str
    nama: str
    sks: int
    deskripsi: str | None = None

    model_config = {"from_attributes": True}


@app.get("/matkul", response_model=list[MatkulOut])
def list_matkul(db: Session = Depends(get_db)):
    stmt = select(Matkul).order_by(Matkul.kode.asc())
    return db.scalars(stmt).all()


@app.post("/matkul", response_model=MatkulOut, status_code=status.HTTP_201_CREATED)
def create_matkul(payload: MatkulCreate, db: Session = Depends(get_db)):
    mk = Matkul(
        kode=payload.kode.strip(),
        nama=payload.nama.strip(),
        sks=payload.sks,
        deskripsi=payload.deskripsi,
    )
    db.add(mk)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Mata kuliah dengan kode '{payload.kode}' sudah terdaftar.",
        )
    db.refresh(mk)
    return mk


@app.put("/matkul/{kode}", response_model=MatkulOut)
def update_matkul(kode: str, payload: MatkulUpdate, db: Session = Depends(get_db)):
    mk = db.scalar(select(Matkul).where(Matkul.kode == kode))
    if not mk:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Mata kuliah dengan kode '{kode}' tidak ditemukan.",
        )

    if payload.nama is not None:
        mk.nama = payload.nama.strip()
    if payload.sks is not None:
        mk.sks = payload.sks
    if payload.deskripsi is not None:
        mk.deskripsi = payload.deskripsi

    db.commit()
    db.refresh(mk)
    return mk


@app.delete("/matkul/{kode}", status_code=status.HTTP_204_NO_CONTENT)
def delete_matkul(kode: str, db: Session = Depends(get_db)):
    mk = db.scalar(select(Matkul).where(Matkul.kode == kode))
    if not mk:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Mata kuliah dengan kode '{kode}' tidak ditemukan.",
        )

    db.delete(mk)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)