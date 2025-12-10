package routes

import (
	"backend/internal/delivery/http/handlers"
	"github.com/labstack/echo/v4"
)

func RegisterPackageRoutes(e *echo.Group, handler *handlers.PackageHandler) {
	packages := e.Group("/paquetes")
	packages.POST("", handler.CreatePackage)
	packages.GET("", handler.GetAllPackages)
	packages.GET("/:id", handler.GetPackageByID)
	packages.PUT("/:id/estado", handler.UpdatePackageStatus)
	packages.DELETE("/:id", handler.DeletePackage)
}
