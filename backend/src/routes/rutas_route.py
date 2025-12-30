from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from database import get_db
import crud
import schemas

router = APIRouter(prefix="/rutas", tags=["Rutas"])

# Obtener todas las rutas
@router.get("/", response_model=List[schemas.Ruta])
def listar_rutas(db: Session = Depends(get_db)):
    return crud.get_rutas(db)

# Obtener una ruta por ID
@router.get("/{id_ruta}", response_model=schemas.Ruta)
def obtener_ruta(id_ruta: int, db: Session = Depends(get_db)):
    ruta = crud.get_ruta(db, id_ruta)
    if not ruta:
        raise HTTPException(status_code=404, detail="Ruta no encontrada")
    return ruta

# Crear ruta
@router.post("/", response_model=schemas.Ruta)
def crear_ruta(data: schemas.RutaCreate, db: Session = Depends(get_db)):
    return crud.crear_ruta(db, data)

# Actualizar ruta
@router.put("/{id_ruta}", response_model=schemas.Ruta)
def actualizar_ruta(id_ruta: int, data: schemas.RutaBase, db: Session = Depends(get_db)):
    ruta = crud.update_ruta(db, id_ruta, data)
    if not ruta:
        raise HTTPException(status_code=404, detail="Ruta no encontrada")
    return ruta

# Eliminar ruta
@router.delete("/{id_ruta}", response_model=schemas.Ruta)
def eliminar_ruta(id_ruta: int, db: Session = Depends(get_db)):
    ruta = crud.delete_ruta(db, id_ruta)
    if not ruta:
        raise HTTPException(status_code=404, detail="Ruta no encontrada")
    return ruta
