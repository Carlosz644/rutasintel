from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

# Importaciones correctas
from database import get_db
import crud
import schemas
import models   #  👈 NECESARIO

router = APIRouter(prefix="/entregas", tags=["Entregas"])

@router.get("/", response_model=List[schemas.Entrega])
def listar_entregas(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return crud.get_entregas(db, skip=skip, limit=limit)

@router.get("/{id_entrega}", response_model=schemas.Entrega)
def obtener_entrega(id_entrega: int, db: Session = Depends(get_db)):
    entrega = crud.get_entrega(db, id_entrega)
    if not entrega:
        raise HTTPException(status_code=404, detail="Entrega no encontrada")
    return entrega

@router.post("/", response_model=schemas.Entrega)
def crear_entrega(entrega: schemas.EntregaBase, db: Session = Depends(get_db)):
    return crud.create_entrega(db, entrega)

@router.put("/{id_entrega}", response_model=schemas.Entrega)
def actualizar_entrega(id_entrega: int, entrega: schemas.EntregaBase, db: Session = Depends(get_db)):
    actualizada = crud.update_entrega(db, id_entrega, entrega)
    if not actualizada:
        raise HTTPException(status_code=404, detail="Entrega no encontrada")
    return actualizada

@router.delete("/{id_entrega}", response_model=schemas.Entrega)
def eliminar_entrega(id_entrega: int, db: Session = Depends(get_db)):
    eliminada = crud.delete_entrega(db, id_entrega)
    if not eliminada:
        raise HTTPException(status_code=404, detail="Entrega no encontrada")
    return eliminada

# Nuevas entregas por ruta
@router.get("/por-ruta/{id_ruta}", response_model=List[schemas.Entrega])
def entregas_por_ruta(id_ruta: int, db: Session = Depends(get_db)):
    entregas = (
        db.query(models.Entrega)
        .filter(models.Entrega.id_ruta == id_ruta)
        .all()
    )
    return entregas or []


# ---------------------------------------------------------
# ✅ PUNTO 6: Agregar nueva entrega a una ruta existente
# ---------------------------------------------------------
@router.post("/agregar-a-ruta/{id_ruta}", response_model=schemas.Entrega)
def agregar_a_ruta(id_ruta: int, entrega: schemas.EntregaBase, db: Session = Depends(get_db)):

    nueva = models.Entrega(
        id_ruta=id_ruta,
        id_cliente=entrega.id_cliente,
        direccion=entrega.direccion,
        estado="pendiente"
    )

    db.add(nueva)
    db.commit()
    db.refresh(nueva)

    return nueva
