from sqlalchemy import select
from app.database import Session, engine
from app.models import Matkul

def main():
    with Session(engine) as db:
        stmt = (
            select(Matkul)
            .where(Matkul.sks == 3)
            .order_by(Matkul.nama.asc())
        )
        daftar = db.scalars(stmt).all()
        for mk in daftar:
            print(f"{mk.kode} | {mk.nama} | {mk.sks} SKS")

if __name__ == "__main__":
    main()
