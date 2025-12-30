from sqlalchemy.orm import Session
from database import SessionLocal
import models

# Obtener un cliente por ID desde SQLAlchemy
def get_cliente_by_id(id_cliente: int):
    db: Session = SessionLocal()
    try:
        cliente = db.query(models.Cliente).filter(models.Cliente.id_cliente == id_cliente).first()

        if not cliente:
            return None

        # Convertir modelo ORM a dict
        return {
            "id_cliente": cliente.id_cliente,
            "nombre": cliente.nombre,
            "direccion": cliente.direccion,
            "latitud": cliente.latitud,
            "longitud": cliente.longitud
        }

    finally:
        db.close()
