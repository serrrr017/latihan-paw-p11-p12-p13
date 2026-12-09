from fastapi import FastAPI, HTTPException, Response, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(title="API KRS")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DATA: list[dict] = [
    {"kode": "IF25-22014", "nama": "Pengembangan Aplikasi Web", "sks": 3},
    {"kode": "IF25-22017", "nama": "Pengembangan Aplikasi Mobile", "sks": 3},
    {"kode": "IF25-21012", "nama": "Basis Data", "sks": 3},
    {"kode": "IF25-21099", "nama": "Kerja Praktik", "sks": 2},
]


class MatkulIn(BaseModel):
    kode: str = Field(..., min_length=1)
    nama: str = Field(..., min_length=1)
    sks: int = Field(..., ge=1, le=10)


class MatkulOut(BaseModel):
    kode: str
    nama: str
    sks: int


@app.get("/")
def beranda():
    return {"pesan": "API KRS berjalan"}


# TODO 1: GET /matkul dengan query sks (opsional) dan batas (bawaan 5 + A)
@app.get("/matkul")
def get_matkul(sks: int | None = None):
    batas_sks = 5 + 5  # Digit terakhir NIM 0 -> A = 5, batas bawaan = 10
    hasil = [m for m in DATA if m["sks"] <= batas_sks]
    if sks is not None:
        hasil = [m for m in hasil if m["sks"] == sks]
    return {"batas_sks": batas_sks, "data": hasil}


# TODO 2: GET /matkul/{kode}, 404 bila tidak ada
@app.get("/matkul/{kode}", response_model=MatkulOut)
def get_matkul_by_kode(kode: str):
    for m in DATA:
        if m["kode"].lower() == kode.lower():
            return m
    raise HTTPException(
        status_code=404,
        detail=f"Mata kuliah dengan kode '{kode}' tidak ditemukan",
    )


@app.get("/halo/{nama}")
def halo_nama(nama: str):
    return {"pesan": f"Halo, {nama}!"}


# TODO 3: model MatkulIn dan POST /matkul (201, 409 bila kode sudah ada)
@app.post("/matkul", response_model=MatkulOut, status_code=status.HTTP_201_CREATED)
def tambah_matkul(item: MatkulIn):
    for m in DATA:
        if m["kode"].lower() == item.kode.lower():
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"Mata kuliah dengan kode '{item.kode}' sudah ada",
            )
    matkul_baru = item.model_dump()
    DATA.append(matkul_baru)
    return matkul_baru


# TODO 4: PUT /matkul/{kode} dan DELETE /matkul/{kode} (204)
@app.put("/matkul/{kode}", response_model=MatkulOut)
def ubah_matkul(kode: str, item: MatkulIn):
    for idx, m in enumerate(DATA):
        if m["kode"].lower() == kode.lower():
            DATA[idx] = item.model_dump()
            return DATA[idx]
    raise HTTPException(
        status_code=404,
        detail=f"Mata kuliah dengan kode '{kode}' tidak ditemukan",
    )


@app.delete("/matkul/{kode}", status_code=status.HTTP_204_NO_CONTENT)
def hapus_matkul(kode: str):
    for idx, m in enumerate(DATA):
        if m["kode"].lower() == kode.lower():
            DATA.pop(idx)
            return Response(status_code=status.HTTP_204_NO_CONTENT)
    raise HTTPException(
        status_code=404,
        detail=f"Mata kuliah dengan kode '{kode}' tidak ditemukan",
    )