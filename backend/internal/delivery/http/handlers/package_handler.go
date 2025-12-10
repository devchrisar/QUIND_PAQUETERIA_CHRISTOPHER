package handlers

import (
	"backend/internal/application/dtos"
	"backend/internal/core/errors"
	"backend/internal/core/ports"
	"backend/pkg/logger"
	"net/http"

	"github.com/labstack/echo/v4"
)

type PackageHandler struct {
	service ports.PackageService
}

func NewPackageHandler(service ports.PackageService) *PackageHandler {
	return &PackageHandler{service: service}
}

// CreatePackage maneja la creación de un nuevo paquete
// @Summary Crear un nuevo paquete
// @Description Crea un nuevo paquete con el destinatario y dirección proporcionados
// @Tags packages
// @Accept json
// @Produce json
// @Param request body dtos.CreatePackageRequest true "Datos del paquete"
// @Success 201 {object} dtos.PackageResponse
// @Failure 400 {object} map[string]string
// @Failure 500 {object} map[string]string
// @Router /paquetes [post]
func (h *PackageHandler) CreatePackage(c echo.Context) error {
	var req dtos.CreatePackageRequest

	if err := c.Bind(&req); err != nil {
		logger.Error("Error en validación de entrada:", err)
		return c.JSON(http.StatusBadRequest, map[string]string{
			"error":   "Datos inválidos",
			"details": err.Error(),
		})
	}

	pkg, err := h.service.CreatePackage(c.Request().Context(), req.RecipientName, req.Address)
	if err != nil {
		logger.Error("Error al crear paquete:", err)
		return c.JSON(http.StatusInternalServerError, map[string]string{
			"error": "Error interno del servidor",
		})
	}

	response := dtos.ToResponse(pkg)
	return c.JSON(http.StatusCreated, response)
}

// GetAllPackages obtiene todos los paquetes
// @Summary Obtener todos los paquetes
// @Description Devuelve una lista de todos los paquetes en el sistema
// @Tags packages
// @Accept json
// @Produce json
// @Success 200 {array} dtos.PackageResponse
// @Failure 500 {object} map[string]string
// @Router /paquetes [get]
func (h *PackageHandler) GetAllPackages(c echo.Context) error {
	packages, err := h.service.GetAllPackages(c.Request().Context())
	if err != nil {
		logger.Error("Error al obtener paquetes:", err)
		return c.JSON(http.StatusInternalServerError, map[string]string{
			"error": "Error interno del servidor",
		})
	}

	response := dtos.ToResponseSlice(packages)
	return c.JSON(http.StatusOK, response)
}

// GetPackageByID obtiene un paquete por su ID
// @Summary Obtener un paquete por ID
// @Description Devuelve los detalles de un paquete específico
// @Tags packages
// @Accept json
// @Produce json
// @Param id path string true "ID del paquete"
// @Success 200 {object} dtos.PackageResponse
// @Failure 404 {object} map[string]string
// @Failure 500 {object} map[string]string
// @Router /paquetes/{id} [get]
func (h *PackageHandler) GetPackageByID(c echo.Context) error {
	id := c.Param("id")

	pkg, err := h.service.GetPackageByID(c.Request().Context(), id)
	if err != nil {
		if err == errors.ErrPackageNotFound {
			return c.JSON(http.StatusNotFound, map[string]string{
				"error": "Paquete no encontrado",
			})
		}
		logger.Error("Error al obtener paquete:", err)
		return c.JSON(http.StatusInternalServerError, map[string]string{
			"error": "Error interno del servidor",
		})
	}

	response := dtos.ToResponse(pkg)
	return c.JSON(http.StatusOK, response)
}

// UpdatePackageStatus actualiza el estado de un paquete
// @Summary Actualizar estado de un paquete
// @Description Actualiza el estado de un paquete (CREATED → EN_TRANSITO → ENTREGADO)
// @Tags packages
// @Accept json
// @Produce json
// @Param id path string true "ID del paquete"
// @Param request body dtos.UpdateStatusRequest true "Nuevo estado"
// @Success 200 {object} dtos.PackageResponse
// @Failure 400 {object} map[string]string
// @Failure 404 {object} map[string]string
// @Failure 500 {object} map[string]string
// @Router /paquetes/{id}/estado [put]
func (h *PackageHandler) UpdatePackageStatus(c echo.Context) error {
	id := c.Param("id")
	var req dtos.UpdateStatusRequest

	if err := c.Bind(&req); err != nil {
		logger.Error("Error en validación de entrada:", err)
		return c.JSON(http.StatusBadRequest, map[string]string{
			"error":   "Datos inválidos",
			"details": err.Error(),
		})
	}

	pkg, err := h.service.UpdatePackageStatus(c.Request().Context(), id, req.Status, req.Location, req.Notes)
	if err != nil {
		switch err {
		case errors.ErrPackageNotFound:
			return c.JSON(http.StatusNotFound, map[string]string{"error": "Paquete no encontrado"})
		case errors.ErrInvalidStatus:
			return c.JSON(http.StatusBadRequest, map[string]string{"error": "Estado inválido"})
		case errors.ErrInvalidStatusTransition:
			return c.JSON(http.StatusBadRequest, map[string]string{"error": "Transición de estado no permitida"})
		default:
			logger.Error("Error al actualizar estado:", err)
			return c.JSON(http.StatusInternalServerError, map[string]string{
				"error": "Error interno del servidor",
			})
		}
	}

	response := dtos.ToResponse(pkg)
	return c.JSON(http.StatusOK, response)
}

// DeletePackage elimina un paquete
// @Summary Eliminar un paquete del sistema
// @Description Elimina un paquete del sistema
// @Tags packages
// @Accept json
// @Produce json
// @Param id path string true "ID del paquete"
// @Success 204 "No Content"
// @Failure 404 {object} map[string]string
// @Failure 500 {object} map[string]string
// @Router /paquetes/{id} [delete]
func (h *PackageHandler) DeletePackage(c echo.Context) error {
	id := c.Param("id")

	err := h.service.DeletePackage(c.Request().Context(), id)
	if err != nil {
		if err == errors.ErrPackageNotFound {
			return c.JSON(http.StatusNotFound, map[string]string{
				"error": "Paquete no encontrado",
			})
		}
		logger.Error("Error al eliminar paquete:", err)
		return c.JSON(http.StatusInternalServerError, map[string]string{
			"error": "Error interno del servidor",
		})
	}

	return c.NoContent(http.StatusNoContent)
}
