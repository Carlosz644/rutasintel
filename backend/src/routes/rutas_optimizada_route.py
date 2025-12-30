from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from pydantic import BaseModel

from database import get_db
import models

router = APIRouter(prefix="/rutas-optimizada", tags=["Ruta Optimizada"])


# ============================
# MODELO Pydantic CORRECTO
# ============================
class RutaPunto(BaseModel):
    lat: float
    lng: float


# =====================================================
# 1️⃣ GUARDAR RUTA OPTIMIZADA
# =====================================================
@router.post("/guardar/{id_ruta}")
def guardar_ruta(id_ruta: int, puntos: List[RutaPunto], db: Session = Depends(get_db)):

    # verificar que la ruta exista
    ruta = db.query(models.Ruta).filter(models.Ruta.id_ruta == id_ruta).first()
    if not ruta:
        raise HTTPException(400, f"La ruta {id_ruta} no existe")

    # borrar puntos anteriores
    db.query(models.RutaOptimizada).filter(
        models.RutaOptimizada.id_ruta == id_ruta
    ).delete()

    # guardar nuevos
    for i, p in enumerate(puntos):
        nuevo = models.RutaOptimizada(
            id_ruta=id_ruta,
            orden=i,
            latitud=p.lat,
            longitud=p.lng,
            estado="pendiente"
        )
        db.add(nuevo)

    db.commit()

    return {"mensaje": "Ruta optimizada guardada", "total": len(puntos)}


# =====================================================
# 2️⃣ OBTENER RUTA OPTIMIZADA
# =====================================================
@router.get("/obtener/{id_ruta}")
def obtener_ruta(id_ruta: int, db: Session = Depends(get_db)):
    
    puntos = db.query(models.RutaOptimizada).filter(
        models.RutaOptimizada.id_ruta == id_ruta
    ).order_by(models.RutaOptimizada.orden).all()

    return [
        {
            "id": p.id,
            "lat": float(p.latitud),
            "lng": float(p.longitud),
            "estado": p.estado
        }
        for p in puntos
    ]


# =====================================================
# 3️⃣ ACTUALIZAR ESTADO DE UN PUNTO
# =====================================================
@router.post("/estado/{id_punto}")
def actualizar_estado(id_punto: int, estado: str, db: Session = Depends(get_db)):

    punto = db.query(models.RutaOptimizada).filter(
        models.RutaOptimizada.id == id_punto
    ).first()

    if not punto:
        raise HTTPException(404, "Punto no encontrado")

    punto.estado = estado
    db.commit()

    return {"mensaje": "Estado actualizado", "punto": id_punto, "estado": estado}
