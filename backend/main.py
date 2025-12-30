from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os

# ============================================
# Crear app PRIMERO (MUY IMPORTANTE)
# ============================================
app = FastAPI(title="API de Rutas de Entrega Optimizada")

# ============================================
# CORS DESPUÉS de crear app
# ============================================
origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ============================================
# Cargar variables de entorno
# ============================================
load_dotenv()

try:
    CEDIS_LAT = float(os.getenv("CEDIS_LAT"))
    CEDIS_LNG = float(os.getenv("CEDIS_LNG"))
except:
    print("⚠️ Advertencia: CEDIS no definido en .env, usando valores por defecto.")
    CEDIS_LAT = 21.9138147
    CEDIS_LNG = -102.3112113

print(">>> CEDIS LAT:", CEDIS_LAT)
print(">>> CEDIS LNG:", CEDIS_LNG)

# ============================================
# Imports de routers
# ============================================
from src.routes.rutas_route import router as rutas_router
from src.routes.users_route import router as users_router
from src.routes.login_route import router as login_router
from src.routes.clientes_route import router as clientes_router
from src.routes.repartidores_route import router as repartidores_router
from src.routes.vehiculos_route import router as vehiculos_router
from src.routes.entregas_route import router as entregas_router
from src.routes.seguimiento_route import router as seguimiento_router
from src.routes.paquetes_route import router as paquetes_router
from src.routes.system_route import router as system_router
from src.routes.matrix_route import router as matrix_router
from src.routes.optimize_route import router as optimize_router
from src.routes.geocode_route import router as geocode_router
from src.routes.optimizar_ia_route import router as optimizar_ia_router
from src.routes.rutas_optimizada_route import router as rutas_optimizada_router
from src.routes.rutas_repartidor_route import router as rutas_repartidor_router

# ============================================
# Registrar routers
# ============================================
app.include_router(clientes_router)
app.include_router(repartidores_router)
app.include_router(vehiculos_router)
app.include_router(users_router)
app.include_router(login_router)
app.include_router(rutas_router)
app.include_router(entregas_router)
app.include_router(paquetes_router)
app.include_router(seguimiento_router)

app.include_router(geocode_router)
app.include_router(matrix_router)
app.include_router(optimize_router)
app.include_router(optimizar_ia_router)
app.include_router(system_router)
app.include_router(rutas_optimizada_router)
app.include_router(rutas_repartidor_router)

app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")
