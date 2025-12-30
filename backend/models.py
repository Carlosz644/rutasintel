from sqlalchemy import (
    Column, Integer, String, DECIMAL, ForeignKey,
    Date, Time, Text, Enum, DateTime
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from datetime import datetime
import enum
from database import Base


# ======================================================
# ENUMS
# ======================================================

class EstadoEntrega(str, enum.Enum):
    pendiente = "pendiente"
    en_camino = "en_camino"
    entregado = "entregado"
    retrasado = "retrasado"
    fallido = "fallido"


class RolUsuario(str, enum.Enum):
    super_admin = "super_admin"
    admin = "admin"
    repartidor = "repartidor"


# ======================================================
# USUARIOS
# ======================================================

class Usuario(Base):
    __tablename__ = "usuarios"

    id_usuario = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(100), nullable=False)
    correo = Column(String(100), unique=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    rol = Column(Enum(RolUsuario), default=RolUsuario.repartidor)
    activo = Column(Integer, default=1)
    creado_en = Column(DateTime, default=func.now())

    rutas = relationship("Ruta", back_populates="repartidor", foreign_keys="Ruta.id_repartidor")


# ======================================================
# CLIENTES
# ======================================================

class Cliente(Base):
    __tablename__ = "clientes"

    id_cliente = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(100))
    direccion = Column(String(200))
    telefono = Column(String(20))
    correo = Column(String(100))
    latitud = Column(DECIMAL(10, 7))
    longitud = Column(DECIMAL(10, 7))

    entregas = relationship("Entrega", back_populates="cliente")


# ======================================================
# VEHICULOS
# ======================================================

class Vehiculo(Base):
    __tablename__ = "vehiculos"

    id_vehiculo = Column(Integer, primary_key=True, index=True)
    marca = Column(String(50))
    modelo = Column(String(50))
    placas = Column(String(20))
    capacidad = Column(Integer)

    rutas = relationship("Ruta", back_populates="vehiculo")


# ======================================================
# RUTAS
# ======================================================

class Ruta(Base):
    __tablename__ = "rutas"

    id_ruta = Column(Integer, primary_key=True, index=True)
    nombre_ruta = Column(String(100))

    id_repartidor = Column(Integer, ForeignKey("usuarios.id_usuario"))
    id_vehiculo = Column(Integer, ForeignKey("vehiculos.id_vehiculo"))
    fecha = Column(Date)
    id_creador = Column(Integer, ForeignKey("usuarios.id_usuario"))

    repartidor = relationship("Usuario", back_populates="rutas", foreign_keys=[id_repartidor])
    vehiculo = relationship("Vehiculo", back_populates="rutas")
    entregas = relationship("Entrega", back_populates="ruta")
    puntos_optimizados = relationship("RutaOptimizada", back_populates="ruta")


# ======================================================
# ENTREGAS (FALTABA! — YA LO AGREGUÉ)
# ======================================================

class Entrega(Base):
    __tablename__ = "entregas"

    id_entrega = Column(Integer, primary_key=True, index=True)
    id_ruta = Column(Integer, ForeignKey("rutas.id_ruta"))
    id_cliente = Column(Integer, ForeignKey("clientes.id_cliente"))
    estado = Column(Enum(EstadoEntrega), default=EstadoEntrega.pendiente)
    comentario = Column(Text, nullable=True)
    creado_en = Column(DateTime, default=func.now())

    ruta = relationship("Ruta", back_populates="entregas")
    cliente = relationship("Cliente", back_populates="entregas")


# ======================================================
# RUTA OPTIMIZADA GUARDADA
# ======================================================

class RutaOptimizada(Base):
    __tablename__ = "rutas_optimizada"

    id = Column(Integer, primary_key=True, index=True)

    # FOREIGN KEY CORREGIDA
    id_ruta = Column(Integer, ForeignKey("rutas.id_ruta"), nullable=False)

    orden = Column(Integer, nullable=False)
    latitud = Column(DECIMAL(10, 7), nullable=False)
    longitud = Column(DECIMAL(10, 7), nullable=False)
    estado = Column(String(20), default="pendiente")

    ruta = relationship("Ruta", back_populates="puntos_optimizados")
