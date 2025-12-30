from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
import models

router = APIRouter(prefix="/rutas-repartidor", tags=["Rutas Repartidor"])

@router.get("/{id_repartidor}")
def rutas_por_repartidor(id_repartidor: int, db: Session = Depends(get_db)):
    rutas = db.query(models.Ruta).filter(
        models.Ruta.id_repartidor == id_repartidor
    ).all()

    return [
        {
            "id_ruta": r.id_ruta,
            "nombre_ruta": r.nombre_ruta,
            "fecha": r.fecha
        }
        for r in rutas
    ]
