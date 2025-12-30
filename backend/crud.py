from sqlalchemy.orm import Session
from fastapi import HTTPException
from typing import List

import models
from auth import hash_password

from schemas import (
    ClienteBase,
    VehiculoBase,
    RutaBase,
    RutaCreate,
    RepartidorBase,
    RepartidorCreate,
)


# =======================================================
# CLIENTES
# =======================================================

def get_clientes(db: Session, skip: int = 0, limit: int = 200):
    return db.query(models.Cliente).offset(skip).limit(limit).all()


def get_cliente(db: Session, id_cliente: int):
    return (
        db.query(models.Cliente)
        .filter(models.Cliente.id_cliente == id_cliente)
        .first()
    )


def create_cliente(db: Session, cliente: ClienteBase):
    nuevo = models.Cliente(
        nombre=cliente.nombre,
        telefono=cliente.telefono,
        direccion=cliente.direccion,
        correo=cliente.correo,
        latitud=cliente.latitud,
        longitud=cliente.longitud
    )

    db.add(nuevo)
    db.commit()
    db.refresh(nuevo)
    return nuevo


def update_cliente(db: Session, id_cliente: int, cliente: ClienteBase):
    db_cliente = get_cliente(db, id_cliente)
    if not db_cliente:
        return None

    db_cliente.nombre = cliente.nombre
    db_cliente.telefono = cliente.telefono
    db_cliente.direccion = cliente.direccion
    db_cliente.correo = cliente.correo
    db_cliente.latitud = cliente.latitud
    db_cliente.longitud = cliente.longitud

    db.commit()
    db.refresh(db_cliente)
    return db_cliente


def get_clientes_by_ids(db: Session, ids: List[int]):
    if not ids:
        return []
    return (
        db.query(models.Cliente)
        .filter(models.Cliente.id_cliente.in_(ids))
        .all()
    )


# =======================================================
# REPARTIDORES
# =======================================================

def get_repartidores(db: Session):
    return (
        db.query(models.Usuario)
        .filter(models.Usuario.rol == "repartidor")
        .all()
    )


def create_repartidor(db: Session, data: RepartidorCreate):
    password_hash = hash_password(data.password)

    nuevo = models.Usuario(
        nombre=data.nombre,
        correo=data.correo,
        password_hash=password_hash,
        rol="repartidor",
        activo=1,
    )

    db.add(nuevo)
    db.commit()
    db.refresh(nuevo)
    return nuevo


def update_repartidor(db: Session, id_repartidor: int, data: RepartidorBase):
    rep = (
        db.query(models.Usuario)
        .filter(
            models.Usuario.id_usuario == id_repartidor,
            models.Usuario.rol == "repartidor",
        )
        .first()
    )

    if not rep:
        raise HTTPException(status_code=404, detail="Repartidor no encontrado")

    rep.nombre = data.nombre
    rep.correo = data.correo

    db.commit()
    db.refresh(rep)
    return rep


# =======================================================
# LOGIN
# =======================================================

def get_usuario_por_correo(db: Session, correo: str):
    return (
        db.query(models.Usuario)
        .filter(models.Usuario.correo == correo)
        .first()
    )


# =======================================================
# VEHÍCULOS
# =======================================================

def get_vehiculos(db: Session, skip: int = 0, limit: int = 200):
    return db.query(models.Vehiculo).offset(skip).limit(limit).all()


# =======================================================
# RUTAS
# =======================================================

def get_rutas(db: Session):
    return db.query(models.Ruta).all()


def crear_ruta(db: Session, data: RutaCreate):
    nueva = models.Ruta(
        nombre_ruta=data.nombre_ruta,
        id_repartidor=data.id_repartidor,
        id_vehiculo=data.id_vehiculo,
        fecha=data.fecha,
        id_creador=data.id_creador,
    )

    db.add(nueva)
    db.commit()
    db.refresh(nueva)
    return nueva


def update_ruta(db: Session, id_ruta: int, data: RutaBase):
    ruta = db.query(models.Ruta).filter(models.Ruta.id_ruta == id_ruta).first()

    if not ruta:
        raise HTTPException(status_code=404, detail="Ruta no encontrada")

    ruta.nombre_ruta = data.nombre_ruta
    ruta.id_vehiculo = data.id_vehiculo
    ruta.id_repartidor = data.id_repartidor

    db.commit()
    db.refresh(ruta)
    return ruta


def delete_ruta(db: Session, id_ruta: int):
    ruta = db.query(models.Ruta).filter(models.Ruta.id_ruta == id_ruta).first()

    if not ruta:
        raise HTTPException(status_code=404, detail="Ruta no encontrada")

    db.delete(ruta)
    db.commit()
    return True


# =======================================================
# ENTREGAS
# =======================================================

def get_entregas(db: Session, skip: int = 0, limit: int = 200):
    return (
        db.query(models.Entrega)
        .offset(skip)
        .limit(limit)
        .all()
    )


def get_entregas_por_ruta(db: Session, id_ruta: int):
    return (
        db.query(models.Entrega)
        .filter(models.Entrega.id_ruta == id_ruta)
        .order_by(models.Entrega.orden.asc())
        .all()
    )


def create_entrega(db: Session, data):
    nueva = models.Entrega(
        id_ruta=data.id_ruta,
        id_cliente=data.id_cliente,
        estado="pendiente",
        orden=data.orden,
        fecha=data.fecha
    )

    db.add(nueva)
    db.commit()
    db.refresh(nueva)
    return nueva
