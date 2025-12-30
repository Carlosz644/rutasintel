#backend/src/routes/optimizar_ia_route.py

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import os

from database import get_db
import crud

# IA
from src.IA.routing import calcular_ruta_nearest_neighbor

# CEDIS tomado del .env o valores por defecto
CEDIS = (
    float(os.getenv("CEDIS_LAT", 21.9138147)),
    float(os.getenv("CEDIS_LNG", -102.3112113))
)

router = APIRouter(prefix="/rutas", tags=["Optimización IA"])


@router.post("/optimizar-ia")
def optimizar_ruta_ia(payload: dict, db: Session = Depends(get_db)):

    id_ruta = payload.get("id_ruta")
    cliente_ids = payload.get("clientes", [])

    if not id_ruta:
        raise HTTPException(400, "Falta id_ruta")

    if not cliente_ids or len(cliente_ids) < 2:
        raise HTTPException(400, "Se necesitan mínimo 2 clientes")

    # Obtener información real de BD
    clientes = crud.get_clientes_by_ids(db, cliente_ids)

    puntos = []
    for c in clientes:
        if c.latitud and c.longitud:
            puntos.append((float(c.latitud), float(c.longitud)))

    if len(puntos) < 2:
        raise HTTPException(400, "Clientes sin coordenadas válidas")

    # 1️⃣ Punto inicial CEDIS
    inicio = CEDIS

    # 2️⃣ Ordenar usando nearest neighbor
    ruta_ordenada = calcular_ruta_nearest_neighbor(inicio, puntos)

    # 3️⃣ Regresar al CEDIS
    ruta_ordenada.append(CEDIS)

    # 4️⃣ Convertir para enviar a React
    salida = [{"lat": p[0], "lng": p[1]} for p in ruta_ordenada]

    return {
        "id_ruta": id_ruta,
        "ruta": salida,
        "puntos_totales": len(salida)
    }
