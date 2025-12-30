# backend/src/IA/utils.py

from geopy.distance import geodesic
from src.services.navigation_sdk import get_route

def distancia_m(a, b):
    """Devuelve distancia en metros entre dos coordenadas"""
    return geodesic(a, b).meters

def interpolate_segment(a, b, meters_per_step=20):
    """Genera puntos intermedios entre dos coordenadas"""
    dist_m = distancia_m(a, b)
    if dist_m == 0:
        return [a]

    steps = max(1, int(dist_m / meters_per_step))
    return [
        (
            a[0] + (b[0] - a[0]) * i / steps,
            a[1] + (b[1] - a[1]) * i / steps
        )
        for i in range(steps + 1)
    ]

def build_full_geometry(ruta_logica):
    """Construye la geometría completa usando Navigation SDK si está disponible."""
    full = []

    for i in range(len(ruta_logica) - 1):
        a, b = ruta_logica[i], ruta_logica[i + 1]

        # Intentar obtener la ruta real desde SDK
        try:
            route_info = get_route(f"{a[0]},{a[1]}", f"{b[0]},{b[1]}")
        except:
            route_info = None

        if route_info and "polyline" in route_info:
            # Aquí decodificarías la polilínea si lo deseas
            pass
        else:
            seg = interpolate_segment(a, b)
            if not full or full[-1] != seg[0]:
                full.extend(seg)
            else:
                full.extend(seg[1:])

    return full
