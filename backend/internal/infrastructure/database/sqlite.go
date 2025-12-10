package database

import (
	"backend/internal/infrastructure/persistence/storage"
	"backend/pkg/logger"
	"github.com/glebarez/sqlite"
	"gorm.io/gorm"
)

func NewSQLiteDB() (*gorm.DB, error) {
	db, err := gorm.Open(sqlite.Open("logitrack.db"), &gorm.Config{})
	if err != nil {
		logger.Error("Error al conectar a SQLite:", err)
		return nil, err
	}

	logger.Info("Conectado a SQLite exitosamente")
	return db, nil
}

func RunMigrations(db *gorm.DB) {
	// Migrar modelos
	err := db.AutoMigrate(&storage.PackageModel{})
	if err != nil {
		logger.Error("Error en migraciones:", err)
		return
	}

	logger.Info("Migraciones completadas")
}
