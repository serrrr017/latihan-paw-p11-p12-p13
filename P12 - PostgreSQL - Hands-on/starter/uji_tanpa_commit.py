from sqlalchemy import select
from app.database import Session, engine
from app.models import Matkul


def main():
    kode_uji = "IF25-22100"
    with Session(engine) as db:
        mk_uji = Matkul(
            kode=kode_uji,
            nama="Rekayasa Perangkat Lunak",
            sks=3,
        )
        db.add(mk_uji)
        # db.commit() sengaja dihapus

    with Session(engine) as db_cek:
        hasil = db_cek.scalar(select(Matkul).where(Matkul.kode == kode_uji))
        print("Hasil cek setelah sesi ditutup tanpa commit:", hasil)


if __name__ == "__main__":
    main()
