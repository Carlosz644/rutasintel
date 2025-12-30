from database import get_db
import models
import schemas
import crud
from src.auth.hashing import Hasher

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session


router = APIRouter(
    prefix="/usuarios",
    tags=["Usuarios"]
)

@router.post("/crear")
def crear_usuario(data: schemas.UsuarioCreate, db: Session = Depends(get_db)):
    existente = crud.get_usuario_por_correo(db, data.correo)
    if existente:
        raise HTTPException(status_code=400, detail="El correo ya está registrado")

    nuevo = models.Usuario(
        nombre=data.nombre,
        correo=data.correo,
        password_hash=Hasher.get_password_hash(data.password),
        rol=data.rol,
        activo=1
    )

    db.add(nuevo)
    db.commit()
    db.refresh(nuevo)
    return nuevo
