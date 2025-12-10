package main

import (
	"backend/internal/application/services"
	"context"
	"github.com/labstack/echo/v4"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"backend/internal/config"
	"backend/internal/delivery/http/handlers"
	"backend/internal/delivery/http/middleware"
	"backend/internal/delivery/http/routes"
	"backend/internal/infrastructure/database"
	"backend/internal/infrastructure/persistence/storage"
	"backend/pkg/logger"

	_ "gorm.io/gorm"
)

func main() {
	// Configurar logger
	logger.SetupLogger()

	// Cargar configuración
	cfg := config.Load()

	// Inicializar base de datos
	db, err := database.NewSQLiteDB()
	if err != nil {
		log.Fatal("Error al conectar a la base de datos:", err)
	}

	// Migraciones automáticas
	database.RunMigrations(db)

	// Inicializar repositorio
	packageRepo := storage.NewPackageRepository(db)

	// Inicializar servicio
	packageService := services.NewPackageService(packageRepo)

	// Inicializar handler
	packageHandler := handlers.NewPackageHandler(packageService)

	// Configurar router Echo
	router := echo.New()

	// Middlewares globales
	router.Use(middleware.CORS())
	router.Use(middleware.Logger())
	router.Use(middleware.Recovery)

	// Configurar rutas
	api := router.Group("/api")
	routes.RegisterPackageRoutes(api, packageHandler)

	// Servidor HTTP
	srv := &http.Server{
		Addr:         ":" + cfg.Port,
		Handler:      router,
		ReadTimeout:  10 * time.Second,
		WriteTimeout: 10 * time.Second,
		IdleTimeout:  30 * time.Second,
	}

	// Iniciar servidor en goroutine
	go func() {
		logger.Info("Servidor iniciado en el puerto " + cfg.Port)
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			logger.Error("Error al iniciar servidor:", err)
		}
	}()

	// Esperar señal para shutdown
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	logger.Info("Apagando servidor...")

	// Timeout para shutdown
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	if err := srv.Shutdown(ctx); err != nil {
		logger.Error("Error en shutdown del servidor:", err)
	}

	logger.Info("Servidor apagado correctamente")
}
