from pydantic import BaseModel
from typing import Optional, List
from datetime import date, datetime


# =====================================================
# USUARIOS (Admins y Repartidores)
# =====================================================
## =====================================================
# USUARIOS (Admins y Repartidores)
# =====================================================

class UsuarioBase(BaseModel):
    nombre: str
    correo: str   # <── backend usa "correo"


class UsuarioCreate(UsuarioBase):
    password: str
    rol: str


class Usuario(UsuarioBase):
    id_usuario: int
    rol: str
    activo: int

    class Config:
        from_attributes = True

# =====================================================
# REPARTIDORES
# =====================================================
class RepartidorBase(BaseModel):
    nombre: str
    correo: str


class RepartidorCreate(RepartidorBase):
    password: str


class Repartidor(RepartidorBase):
    id_usuario: int

    class Config:
        from_attributes = True


# =====================================================
# CLIENTES
# =====================================================
class ClienteBase(BaseModel):
    nombre: str
    direccion: Optional[str] = None
    telefono: Optional[str] = None
    correo: Optional[str] = None
    latitud: Optional[float] = None
    longitud: Optional[float] = None


class Cliente(ClienteBase):
    id_cliente: int

    class Config:
        from_attributes = True


# =====================================================
# VEHÍCULOS
# =====================================================
class VehiculoBase(BaseModel):
    marca: str
    modelo: str
    placas: str
    capacidad: int


class Vehiculo(VehiculoBase):
    id_vehiculo: int

    class Config:
        from_attributes = True


# =====================================================
# RUTAS
# =====================================================
class RutaBase(BaseModel):
    nombre_ruta: str
    id_repartidor: int
    id_vehiculo: int
    fecha: date


class RutaCreate(RutaBase):
    id_creador: int


class Ruta(RutaBase):
    id_ruta: int
    id_creador: int

    class Config:
        from_attributes = True


# =====================================================
# ENTREGAS
# =====================================================
class EntregaBase(BaseModel):
    id_ruta: int
    id_cliente: int
    direccion: str
    estado: str
    fecha_entrega: Optional[date]
    hora_entrega: Optional[str]
    observaciones: Optional[str]


class Entrega(EntregaBase):
    id_entrega: int

    class Config:
        from_attributes = True


# =====================================================
# PAQUETES
# =====================================================
class PaqueteBase(BaseModel):
    id_entrega: int
    descripcion: str
    peso: float
    valor: float


class Paquete(PaqueteBase):
    id_paquete: int

    class Config:
        from_attributes = True


# =====================================================
# SEGUIMIENTO
# =====================================================
class SeguimientoBase(BaseModel):
    id_entrega: int
    estado: str
    comentario: Optional[str] = None


class Seguimiento(SeguimientoBase):
    id_seguimiento: int
    fecha: datetime

    class Config:
        from_attributes = True


# =====================================================
# EVIDENCIAS
# =====================================================
class EvidenciaBase(BaseModel):
    id_entrega: int
    url_foto: str
    tipo: str


class Evidencia(EvidenciaBase):
    id_evidencia: int
    fecha_subida: datetime

    class Config:
        from_attributes = True


# =====================================================
# OPTIMIZACIÓN DE RUTA (IA)
# =====================================================
class ResultadoRutaOptimizada(BaseModel):
    nombre: str
    direccion: str
    latitud: float
    longitud: float
    distancia_km: float
    duracion_min: float


class LoginData(BaseModel):
    correo: str
    password: str

class PuntoRuta(BaseModel):
    lat: float
    lng: float
