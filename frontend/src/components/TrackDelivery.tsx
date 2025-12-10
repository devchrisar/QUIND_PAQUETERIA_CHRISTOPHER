import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Package, MapPin, Clock, User, Navigation } from "lucide-react";
// Importación para los estilos del mapa
import "leaflet/dist/leaflet.css";
// Importaciones de React Leaflet
import { MapContainer, TileLayer, Polyline, Popup } from "react-leaflet";
// Importación del marcador animado
import DriftMarker from "react-leaflet-drift-marker";

const TrackDelivery = () => {
  const { packageId } = useParams<{ packageId: string }>();

  // ==================== DATOS DE EJEMPLO ====================
  // Estado del paquete
  const packageStatus = {
    id: packageId || "TRK-789-456-123",
    state: "En reparto",
    recipient: "María González",
    address: "Calle Principal 123, Ciudad, CP 28001",
    estimatedDelivery: "2025-12-10, 14:00 - 16:00",
  };

  // Puntos de la ruta (coordenadas [lat, lng])
  const routePath = [
    [40.4168, -3.7038], // Punto de origen (ej. centro de distribución)
    [40.418, -3.702],
    [40.419, -3.701],
    [40.4205, -3.699], // Ubicación actual del repartidor
    [40.4215, -3.697], // Destino (dirección del destinatario)
  ];

  // Eventos de la línea de tiempo
  const timelineEvents = [
    {
      id: 1,
      status: "Pedido confirmado",
      time: "09:00 AM",
      date: "2025-12-10",
      completed: true,
    },
    {
      id: 2,
      status: "Empaquetado",
      time: "10:30 AM",
      date: "2025-12-10",
      completed: true,
    },
    {
      id: 3,
      status: "En centro de distribución",
      time: "11:45 AM",
      date: "2025-12-10",
      completed: true,
    },
    {
      id: 4,
      status: "En reparto",
      time: "13:15 PM",
      date: "2025-12-10",
      completed: true,
      current: true,
    },
    {
      id: 5,
      status: "Entregado",
      time: "Por confirmar",
      date: "2025-12-10",
      completed: false,
    },
  ];

  // ==================== LÓGICA DEL MAPA ====================
  // Estado para la posición actual del repartidor (simulada)
  const [currentPosition, setCurrentPosition] = useState(routePath[3]);
  const [pathTaken, setPathTaken] = useState(routePath.slice(0, 4)); // Ruta recorrida hasta ahora

  // Simula el movimiento del repartidor cada 5 segundos (solo para demostración)
  useEffect(() => {
    const interval = setInterval(() => {
      // En una app real, aquí se obtendría la nueva ubicación de una API
      // Para este ejemplo, alternamos entre dos puntos cercanos
      setCurrentPosition((prevPos) =>
        prevPos[0] === routePath[3][0] ? routePath[4] : routePath[3]
      );
      // Simula que se va agregando un nuevo punto a la ruta recorrida
      setPathTaken((prev) =>
        prev.length < routePath.length
          ? [...prev, routePath[prev.length]]
          : prev
      );
    }, 5000);

    return () => clearInterval(interval);
  }, [routePath]);

  // Opciones de estilo para la línea de la ruta
  const polylineOptions = { color: "#3b82f6", weight: 4, opacity: 0.7 };

  // ==================== RENDERIZADO ====================
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-8 font-sans">
      <div className="max-w-6xl mx-auto">
        {/* Sección 1: Estado e ID del Paquete */}
        <div className="mb-8 bg-white rounded-2xl shadow-xl p-6 md:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Package className="w-8 h-8 text-emerald-600" />
                <span className="text-sm font-semibold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full">
                  {packageStatus.state}
                </span>
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-slate-900">
                Paquete #{packageStatus.id}
              </h1>
              <p className="text-slate-600 mt-2">
                Estimado:{" "}
                <span className="font-semibold">
                  {packageStatus.estimatedDelivery}
                </span>
              </p>
            </div>
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div className="flex items-center gap-2 text-slate-700">
                <Navigation className="w-5 h-5" />
                <span className="font-medium">
                  Seguimiento en tiempo real activo
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Sección 2: Mapa en Tiempo Real */}
        <div className="mb-8 bg-white rounded-2xl shadow-xl p-4 md:p-6">
          <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            Ruta de entrega en vivo
          </h2>
          <div className="h-[400px] rounded-xl overflow-hidden border border-slate-200">
            {/* Contenedor del Mapa - Es fundamental que tenga una altura definida */}
            <MapContainer
              center={currentPosition}
              zoom={15}
              style={{ height: "100%", width: "100%" }}
              scrollWheelZoom={true}
            >
              {/* Capa base del mapa (OpenStreetMap) */}
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {/* Línea que muestra la ruta ya recorrida */}
              <Polyline pathOptions={polylineOptions} positions={pathTaken} />

              {/* Marcador ANIMADO para la ubicación actual del repartidor */}
              <DriftMarker
                position={currentPosition}
                duration={1000} // Duración de la animación en milisegundos
                keepAtCenter={false}
              >
                <Popup>
                  <div className="font-sans">
                    <span className="font-bold">Repartidor en movimiento</span>{" "}
                    <br />
                    Ubicación actualizada hace unos segundos.
                  </div>
                </Popup>
              </DriftMarker>
            </MapContainer>
          </div>
          <p className="text-sm text-slate-500 mt-3 text-center">
            <Clock className="inline w-4 h-4 mr-1" />
            La ubicación se actualiza automáticamente. Ruta azul = camino
            recorrido.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Sección 3: Línea de Tiempo (Ocupa 2 columnas) */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 h-full">
              <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Progreso del envío
              </h2>
              {/* Línea de tiempo personalizada con Tailwind */}
              <div className="relative">
                {/* Línea vertical central */}
                <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-slate-200"></div>

                {timelineEvents.map((event, index) => (
                  <div
                    key={event.id}
                    className="relative flex items-start mb-8 last:mb-0"
                  >
                    {/* Icono o punto */}
                    <div
                      className={`z-10 flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center
          ${
            event.current
              ? "bg-blue-600 ring-4 ring-blue-100"
              : event.completed
              ? "bg-emerald-500"
              : "bg-slate-300"
          }`}
                    >
                      {event.current ? (
                        <Navigation className="w-4 h-4 text-white" />
                      ) : event.completed ? (
                        <svg
                          className="w-4 h-4 text-white"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="3"
                            d="M5 13l4 4L19 7"
                          ></path>
                        </svg>
                      ) : (
                        <div className="w-2 h-2 bg-white rounded-full"></div>
                      )}
                    </div>

                    {/* Contenido del evento */}
                    <div className="ml-6 pb-1 flex-1">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <h3
                          className={`font-bold ${
                            event.current
                              ? "text-blue-700"
                              : event.completed
                              ? "text-slate-900"
                              : "text-slate-500"
                          }`}
                        >
                          {event.status}
                        </h3>
                        <div className="text-sm text-slate-500">
                          <span>{event.date}</span> ·{" "}
                          <span className="font-medium">{event.time}</span>
                        </div>
                      </div>
                      {/* Línea divisoria para eventos no finalizados */}
                      {index < timelineEvents.length - 1 && (
                        <div className="mt-4 pt-4 border-t border-slate-100"></div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sección 4: Información del Destinatario (Ocupa 1 columna) */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 h-full">
              <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                <User className="w-5 h-5" />
                Información de entrega
              </h2>
              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-2">
                    Destinatario
                  </h3>
                  <p className="text-lg font-bold text-slate-900">
                    {packageStatus.recipient}
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-2">
                    Dirección de entrega
                  </h3>
                  <p className="text-slate-700 leading-relaxed">
                    {packageStatus.address}
                  </p>
                </div>
                <div className="pt-6 border-t border-slate-200">
                  <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-2">
                    Notas
                  </h3>
                  <p className="text-slate-600 text-sm">
                    El repartidor puede contactar al teléfono registrado. Por
                    favor, asegúrate de que alguien reciba el paquete.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrackDelivery;
