from sqlalchemy import select
from app.database import Session, engine
from app.models import Matkul


def main():
    with Session(engine) as db:
        kode_baru = "IF25-22099"
        ada = db.scalar(select(Matkul).where(Matkul.kode == kode_baru))
        if not ada:
            mk_baru = Matkul(
                kode=kode_baru,
                nama="Keamanan Informasi",
                sks=3,
            )
            db.add(mk_baru)
            db.commit()
            print("Berhasil menambah mata kuliah baru:", kode_baru)
        else:
            print("Mata kuliah sudah ada di database:", kode_baru)

        total_matkul = db.scalars(select(Matkul)).all()
        print("Total baris di tabel matkul:", len(total_matkul))


if __name__ == "__main__":
    main()
