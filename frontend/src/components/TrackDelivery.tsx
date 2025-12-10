import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Package, MapPin, Clock, User, Navigation, Truck, CheckCircle } from "lucide-react";
import { toast } from "react-toastify";
// Importación para los estilos del mapa
import "leaflet/dist/leaflet.css";
// Importaciones de React Leaflet
import { MapContainer, TileLayer, Polyline, Popup } from "react-leaflet";
// Importación del marcador animado
import DriftMarker from "react-leaflet-drift-marker";

// Tipo para los datos del paquete
interface PackageData {
  id: string;
  recipientName: string;
  address: string;
  status: string;
  createdAt: string;
  estimatedDelivery?: string;
  currentLocation?: string;
}

const TrackDelivery = () => {
  const { packageId } = useParams<{ packageId: string }>();
  
  // Estado para datos reales del paquete
  const [packageData, setPackageData] = useState<PackageData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // URL del backend real
  const API_BASE_URL = "http://localhost:3001/api";

  // ==================== DATOS SIMULADOS (mantener por ahora) ====================
  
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

  // ==================== LÓGICA DEL MAPA (mantener simulado) ====================
  // Estado para la posición actual del repartidor (simulada)
  const [currentPosition, setCurrentPosition] = useState(routePath[3]);
  const [pathTaken, setPathTaken] = useState(routePath.slice(0, 4)); // Ruta recorrida hasta ahora

  // Simula el movimiento del repartidor cada 5 segundos (solo para demostración)
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentPosition((prevPos) =>
        prevPos[0] === routePath[3][0] ? routePath[4] : routePath[3]
      );
      setPathTaken((prev) =>
        prev.length < routePath.length
          ? [...prev, routePath[prev.length]]
          : prev
      );
    }, 5000);

    return () => clearInterval(interval);
  }, [routePath]);

  useEffect(() => {
    const fetchPackageData = async () => {
      if (!packageId) return;
      
      try {
        setIsLoading(true);
        const response = await fetch(`${API_BASE_URL}/paquetes/${packageId}`);
        
        if (!response.ok) {
          throw new Error(`Error HTTP: ${response.status}`);
        }
        
        const data = await response.json();
        setPackageData(data);
      } catch (error) {
        console.error("Error al cargar los datos del paquete:", error);
        toast.error("Error al cargar los datos del paquete");
        
        setPackageData({
          id: packageId,
          recipientName: "Cargando...",
          address: "Cargando...",
          status: "CREADO",
          createdAt: new Date().toISOString(),
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchPackageData();
  }, [packageId]);

  // Opciones de estilo para la línea de la ruta
  const polylineOptions = { color: "#3b82f6", weight: 4, opacity: 0.7 };

  // Función para obtener el texto del estado
  const getStatusText = (status: string) => {
    switch (status) {
      case "CREADO":
        return "Creado";
      case "EN_TRANSITO":
        return "En Tránsito";
      case "ENTREGADO":
        return "Entregado";
      default:
        return status;
    }
  };

  // Función para obtener el color del estado
  const getStatusColor = (status: string) => {
    switch (status) {
      case "CREADO":
        return "text-blue-800 bg-blue-50";
      case "EN_TRANSITO":
        return "text-yellow-800 bg-yellow-50";
      case "ENTREGADO":
        return "text-green-800 bg-green-50";
      default:
        return "text-slate-800 bg-slate-50";
    }
  };

  // Función para formatear fecha
  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("es-ES", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    } catch (error) {
      return dateString;
    }
  };

  // Función para obtener el texto del estado para mostrar
  const getStatusDisplay = (status: string) => {
    switch (status) {
      case "CREADO":
        return "Preparando envío";
      case "EN_TRANSITO":
        return "En reparto";
      case "ENTREGADO":
        return "Entregado";
      default:
        return "Estado desconocido";
    }
  };

  // Si está cargando
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-8 font-sans flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Cargando información del paquete...</p>
        </div>
      </div>
    );
  }

  // Si no hay datos del paquete
  if (!packageData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-8 font-sans flex items-center justify-center">
        <div className="text-center">
          <Package className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-700">Paquete no encontrado</h2>
          <p className="text-slate-500 mt-2">
            El paquete con ID #{packageId} no existe o no se pudo cargar
          </p>
        </div>
      </div>
    );
  }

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
                <span className={`text-sm font-semibold px-3 py-1 rounded-full ${getStatusColor(packageData.status)}`}>
                  {getStatusDisplay(packageData.status)}
                </span>
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-slate-900">
                Paquete #{packageData.id.substring(0, 12)}...
              </h1>
              <p className="text-slate-600 mt-2">
                Creado:{" "}
                <span className="font-semibold">
                  {formatDate(packageData.createdAt)}
                </span>
              </p>
              {packageData.estimatedDelivery && (
                <p className="text-slate-600 mt-1">
                  Entrega estimada:{" "}
                  <span className="font-semibold">
                    {formatDate(packageData.estimatedDelivery)}
                  </span>
                </p>
              )}
            </div>
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div className="flex items-center gap-2 text-slate-700">
                <Navigation className="w-5 h-5" />
                <span className="font-medium">
                  {packageData.status === "EN_TRANSITO" 
                    ? "Seguimiento en tiempo real activo" 
                    : "Seguimiento de paquete"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Sección 2: Mapa en Tiempo Real (SIMULADO) */}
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
          {/* Sección 3: Línea de Tiempo (SIMULADA) */}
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

          {/* Sección 4: Información del Destinatario */}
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
                    {packageData.recipientName}
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-2">
                    Dirección de entrega
                  </h3>
                  <p className="text-slate-700 leading-relaxed">
                    {packageData.address}
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-2">
                    Estado actual
                  </h3>
                  <div className={`px-3 py-2 rounded-lg inline-flex items-center gap-2 ${
                    packageData.status === "CREADO" ? "bg-blue-100 text-blue-800" :
                    packageData.status === "EN_TRANSITO" ? "bg-yellow-100 text-yellow-800" :
                    "bg-green-100 text-green-800"
                  }`}>
                    {packageData.status === "CREADO" ? (
                      <Package className="w-4 h-4" />
                    ) : packageData.status === "EN_TRANSITO" ? (
                      <Truck className="w-4 h-4" />
                    ) : (
                      <CheckCircle className="w-4 h-4" />
                    )}
                    <span className="font-medium">
                      {getStatusText(packageData.status)}
                    </span>
                  </div>
                </div>
                {packageData.currentLocation && (
                  <div>
                    <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-2">
                      Última ubicación registrada
                    </h3>
                    <p className="text-slate-700">
                      {packageData.currentLocation}
                    </p>
                  </div>
                )}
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