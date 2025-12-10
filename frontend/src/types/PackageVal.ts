import { z } from "zod";
export const packageSchema = z.object({
  recipientName: z
    .string({
      required_error: "El nombre del destinatario es obligatorio.",
    })
    .trim()
    .min(3, "El nombre debe tener al menos 3 caracteres.")
    .max(100, "El nombre no puede exceder los 100 caracteres.")
    .regex(
      /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/,
      "El nombre solo puede contener letras y espacios."
    ), // Solo letras y espacios
  address: z
    .string({
      required_error: "La dirección es obligatoria.",
    })
    .trim()
    .min(10, "La dirección debe ser más detallada (mínimo 10 caracteres).")
    .max(250, "La dirección no puede exceder los 250 caracteres."),
  // Aunque el status no se edita en el formulario de creación, se incluye para validación
  status: z.literal("CREATED"),
});
