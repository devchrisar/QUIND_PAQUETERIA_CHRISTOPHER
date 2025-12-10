import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { toast } from "react-toastify";
import { Package, MapPin, User, Truck, CheckCircle, Edit } from "lucide-react";
import { type PackageData } from "../types/Package";
import { useForm, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { packageSchema } from "../types/PackageVal";
import { useNavigate } from "react-router-dom";

type PackageFormInputs = z.infer<typeof packageSchema>;

type FormDataType = Pick<PackageData, "recipientName" | "address" | "status">;

const SignUp: React.FC = () => {
  const [packages, setPackages] = useState<PackageData[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  const handlePackageClick = (id: string) => {
    // 👈 Función para manejar el clic de los paquetes en la lista y navegar
    navigate(`/track-delivery/${id}`);
  };

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isValid, isDirty },
  } = useForm<PackageFormInputs>({
    resolver: zodResolver(packageSchema),
    defaultValues: {
      recipientName: "",
      address: "",
      status: "CREADO",
    },
    mode: "onBlur",
  });

  //!! API CAMBIAR
  const API_BASE_URL = "http://localhost:3000/api";

  useEffect(() => {
    fetchPackages();
  }, []);

  const fetchPackages = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/paquetes`);
      if (response.ok) {
        const data = await response.json();
        setPackages(data);
      }
    } catch (error) {
      console.error("Error loading packages:", error);
      toast.error("Error al cargar los paquetes");

      // Datos de ejemplo para desarrollo
      setPackages([
        {
          id: "1",
          recipientName: "Juan Pérez",
          address: "Av. Principal 123, Lima",
          status: "ENTREGADO",
          createdAt: "2024-01-15T10:30:00Z",
        },
        {
          id: "2",
          recipientName: "María García",
          address: "Calle Secundaria 456, Arequipa",
          status: "EN_TRANSITO",
          createdAt: "2024-01-16T14:20:00Z",
        },
        {
          id: "3",
          recipientName: "Carlos López",
          address: "Jr. Comercio 789, Trujillo",
          status: "CREADO",
          createdAt: "2024-01-17T09:15:00Z",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit: SubmitHandler<PackageFormInputs> = async (formData) => {
    setIsSubmitting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/paquetes`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success("¡Paquete creado exitosamente!");
        reset(); // Limpia el formulario después del éxito
        fetchPackages(); // Recargar lista
      } else {
        toast.error(`Error: ${data.message || "Error al crear paquete"}`);
      }
    } catch (error) {
      console.error("Error creating package:", error);
      toast.error("Error de conexión. Por favor, inténtalo más tarde.");

      // Simular creación exitosa en desarrollo
      const newPackage = {
        ...formData,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
      };
      setPackages((prev) => [newPackage, ...prev]);
      toast.success("¡Paquete creado exitosamente! (Simulado)");
      reset();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStatusChange = async (
    id: string,
    currentStatus: PackageData["status"]
  ) => {
    let nextStatus: PackageData["status"];
    switch (currentStatus) {
      case "CREADO":
        nextStatus = "EN_TRANSITO";
        break;
      case "EN_TRANSITO":
        nextStatus = "ENTREGADO";
        break;
      default:
        toast.error("Este paquete ya ha sido entregado");
        return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/paquetes/${id}/estado`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (response.ok) {
        toast.success(`Estado actualizado a: ${nextStatus}`);
        fetchPackages(); // Recargar lista
      } else {
        const data = await response.json();
        toast.error(`Error: ${data.message || "Error al actualizar estado"}`);
      }
    } catch (error) {
      console.error("Error updating status:", error);
      toast.error("Error de conexión");

      // Simular actualización en desarrollo
      setPackages((prev) =>
        prev.map((pkg) =>
          pkg.id === id ? { ...pkg, status: nextStatus } : pkg
        )
      );
      toast.success(`Estado actualizado a: ${nextStatus} (Simulado)`);
    }
  };

  const getStatusIcon = (status: PackageData["status"]) => {
    switch (status) {
      case "CREADO":
        return <Package className="w-5 h-5 text-blue-500" />;
      case "EN_TRANSITO":
        return <Truck className="w-5 h-5 text-yellow-500" />;
      case "ENTREGADO":
        return <CheckCircle className="w-5 h-5 text-green-500" />;
    }
  };

  const getStatusColor = (status: PackageData["status"]) => {
    switch (status) {
      case "CREADO":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "EN_TRANSITO":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "ENTREGADO":
        return "bg-green-100 text-green-800 border-green-200";
    }
  };

  const getStatusText = (status: PackageData["status"]) => {
    switch (status) {
      case "CREADO":
        return "Creado";
      case "EN_TRANSITO":
        return "En Tránsito";
      case "ENTREGADO":
        return "Entregado";
    }
  };

  const InputField: React.FC<{
    name: keyof PackageFormInputs;
    type: string;
    icon: React.ReactNode;
    placeholder: string;
  }> = ({ name, type, icon, placeholder }) => {
    const error = errors[name]?.message;

    return (
      <div className="space-y-1">
        <div
          className={`flex items-center border-2 rounded-xl transition-all duration-300 ${
            error
              ? "border-red-500 bg-red-50/50"
              : "border-slate-200 bg-white/70 focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-200"
          }`}
        >
          <div className="px-4 text-slate-400">{icon}</div>
          <input
            type={type}
            id={name}
            {...register(name)}
            className="w-full px-2 py-3 bg-transparent outline-none placeholder:text-slate-400"
            placeholder={placeholder}
          />
        </div>
        {error && (
          <p
            className="text-red-500 text-xs mt-1 ml-2 font-medium"
            role="alert"
          >
            {error}
          </p>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-emerald-50 p-4 md:p-8 font-sans">
      <motion.img
        src="/Adobe_Express_file_chris_quind.png"
        alt="Logo LogiTrack"
        className="absolute top-[30px] right-[30px] w-40 h-40 object-contain p-2 bg-white rounded-full shadow-lg border-4 border-slate-100/50"
        initial={{ scale: 0, rotate: 180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{
          duration: 0.5,
          delay: 0.5,
          type: "spring",
          stiffness: 20,
        }}
      />

      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-10 pt-8">
          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-800 mb-3">
            LogiTrack
          </h1>
          <p className="text-lg text-slate-600">
            Sistema de Seguimiento de Paquetes Simplificado
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Formulario para crear paquete */}
          <motion.div
            className="bg-white rounded-3xl shadow-2xl p-6 sm:p-8 border border-slate-200/80"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2">
              <Package className="w-6 h-6 text-emerald-600" />
              Crear Nuevo Paquete
            </h2>

            {/* ** USAMOS handleSubmit DE REACT HOOK FORM ** */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <InputField
                name="recipientName"
                type="text"
                icon={<User className="w-5 h-5" />}
                placeholder="Nombre del Destinatario (ej: Juan Pérez)"
              />

              <InputField
                name="address"
                type="text"
                icon={<MapPin className="w-5 h-5" />}
                placeholder="Dirección de Entrega (ej: Av. Principal 123, Lima)"
              />

              <div className="bg-slate-50 rounded-xl p-4">
                <p className="text-sm text-slate-600 mb-2">Estado Inicial:</p>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-800 rounded-lg border border-blue-200">
                    <Package className="w-4 h-4" />
                    <span className="font-medium">CREADO</span>
                  </div>
                  <p className="text-sm text-slate-500 ml-2">
                    (Los paquetes se crean automáticamente en estado CREADO)
                  </p>
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={isSubmitting || !isValid || !isDirty}
                className={`w-full flex items-center justify-center space-x-2 text-white py-3 rounded-xl font-semibold text-lg transition-all duration-300 shadow-md ${
                  isSubmitting || !isValid || !isDirty
                    ? "bg-slate-400 cursor-not-allowed"
                    : "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-400/50"
                }`}
              >
                {isSubmitting ? (
                  <>
                    <svg
                      className="animate-spin h-5 w-5 text-white"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="none"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    <span>Creando...</span>
                  </>
                ) : (
                  <>
                    <Package className="w-5 h-5" />
                    <span>Crear Paquete</span>
                  </>
                )}
              </motion.button>
            </form>
          </motion.div>

          <motion.div
            className="bg-white rounded-3xl shadow-2xl p-6 sm:p-8 border border-slate-200/80"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2">
              <Truck className="w-6 h-6 text-emerald-600" />
              Paquetes en Sistema ({packages.length})
            </h2>

            {isLoading ? (
              <div className="flex justify-center py-10">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-600"></div>
              </div>
            ) : packages.length === 0 ? (
              // ... No hay paquetes
              <div className="text-center py-10">
                <Package className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500">No hay paquetes registrados</p>
              </div>
            ) : (
              // ... lista de paquetes
              <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                {packages.map((pkg) => (
                  <motion.div
                    key={pkg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    onClick={() => pkg.id && handlePackageClick(pkg.id)}
                    className="border border-slate-200 rounded-2xl p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-mono text-sm text-slate-500">
                            ID: {pkg.id?.substring(0, 8)}...
                          </span>
                        </div>
                        <h3 className="font-bold text-lg text-slate-800">
                          {pkg.recipientName}
                        </h3>
                        <p className="text-slate-600 text-sm flex items-center gap-1 mt-1">
                          <MapPin className="w-4 h-4" />
                          {pkg.address}
                        </p>
                      </div>
                      <div
                        className={`px-3 py-1 rounded-full border ${getStatusColor(
                          pkg.status
                        )} flex items-center gap-2`}
                      >
                        {getStatusIcon(pkg.status)}
                        <span className="font-medium">
                          {getStatusText(pkg.status)}
                        </span>
                      </div>
                    </div>

                    <div className="flex justify-between items-center mt-4 pt-4 border-t border-slate-100">
                      <span className="text-sm text-slate-500">
                        Creado:{" "}
                        {pkg.createdAt
                          ? new Date(pkg.createdAt).toLocaleDateString()
                          : "N/A"}
                      </span>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          pkg.id && handleStatusChange(pkg.id, pkg.status);
                        }}
                        disabled={pkg.status === "ENTREGADO"}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                          pkg.status === "ENTREGADO"
                            ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                            : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                        }`}
                      >
                        <Edit className="w-4 h-4" />
                        {pkg.status === "CREADO" && "Marcar como En Tránsito"}
                        {pkg.status === "EN_TRANSITO" &&
                          "Marcar como Entregado"}
                        {pkg.status === "ENTREGADO" && "Entregado ✓"}
                      </motion.button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </div>

        <motion.div
          className="mt-8 bg-white rounded-3xl shadow-xl p-6 border border-slate-200/80"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <h3 className="text-xl font-bold text-slate-800 mb-4">
            Flujo de Estados
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-2xl border border-blue-100">
              <Package className="w-8 h-8 text-blue-600 mx-auto mb-2" />
              <h4 className="font-bold text-blue-800">CREADO</h4>
              <p className="text-sm text-blue-600">
                Paquete registrado en el sistema
              </p>
            </div>
            <div className="text-center p-4 bg-yellow-50 rounded-2xl border border-yellow-100">
              <Truck className="w-8 h-8 text-yellow-600 mx-auto mb-2" />
              <h4 className="font-bold text-yellow-800">EN TRÁNSITO</h4>
              <p className="text-sm text-yellow-600">En camino al destino</p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-2xl border border-green-100">
              <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-2" />
              <h4 className="font-bold text-green-800">ENTREGADO</h4>
              <p className="text-sm text-green-600">Entrega completada</p>
            </div>
          </div>
          <p className="text-center text-slate-500 text-sm mt-4">
            Nota: Los estados solo pueden avanzar en orden y no se puede
            retroceder
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default SignUp;
