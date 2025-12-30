from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from database import get_db
import crud
import schemas

router = APIRouter(prefix="/clientes", tags=["Clientes"])

@router.get("/", response_model=List[schemas.Cliente])
def listar_clientes(db: Session = Depends(get_db)):
    return crud.get_clientes(db)

@router.get("/{id_cliente}", response_model=schemas.Cliente)
def obtener_cliente(id_cliente: int, db: Session = Depends(get_db)):
    cliente = crud.get_cliente(db, id_cliente)
    if not cliente:
        raise HTTPException(status_code=404, detail="Cliente no encontrado")
    return cliente

@router.post("/", response_model=schemas.Cliente)
def crear_cliente(cliente: schemas.ClienteBase, db: Session = Depends(get_db)):
    return crud.create_cliente(db, cliente)

@router.put("/{id_cliente}", response_model=schemas.Cliente)
def actualizar_cliente(id_cliente: int, cliente: schemas.ClienteBase, db: Session = Depends(get_db)):
    actualizado = crud.update_cliente(db, id_cliente, cliente)
    if not actualizado:
        raise HTTPException(status_code=404, detail="Cliente no encontrado")
    return actualizado

@router.delete("/{id_cliente}", response_model=schemas.Cliente)
def eliminar_cliente(id_cliente: int, db: Session = Depends(get_db)):

    eliminado = crud.delete_cliente(db, id_cliente)
    if not eliminado:
        raise HTTPException(status_code=404, detail="Cliente no encontrado")
    return eliminado
