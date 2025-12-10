package storage

import (
	"backend/internal/core/domain"
	"time"
)

// PackageModel es el modelo GORM para la base de datos
type PackageModel struct {
	ID                string    `gorm:"primaryKey;type:varchar(36)"`
	RecipientName     string    `gorm:"not null"`
	Address           string    `gorm:"not null"`
	Status            string    `gorm:"not null"`
	CreatedAt         time.Time `gorm:"autoCreateTime"`
	UpdatedAt         time.Time `gorm:"autoUpdateTime"`
	EstimatedDelivery *time.Time
	CurrentLocation   string
	TrackingHistory   string `gorm:"type:json"` // Almacenar como JSON
}

func (PackageModel) TableName() string {
	return "packages"
}

// ToGormModel convierte un domain.Package a PackageModel
func ToGormModel(pkg *domain.Package) *PackageModel {
	// Convertir tracking history a JSON string
	trackingJSON := "" // Se necesita serializar a JSON

	return &PackageModel{
		ID:                pkg.ID,
		RecipientName:     pkg.RecipientName,
		Address:           pkg.Address,
		Status:            string(pkg.Status),
		CreatedAt:         pkg.CreatedAt,
		UpdatedAt:         pkg.UpdatedAt,
		EstimatedDelivery: pkg.EstimatedDelivery,
		CurrentLocation:   pkg.CurrentLocation,
		TrackingHistory:   trackingJSON,
	}
}

// ToDomainModel convierte un PackageModel a domain.Package
func ToDomainModel(model *PackageModel) *domain.Package {
	// Parsear tracking history desde JSON
	var trackingHistory []domain.TrackingEvent

	return &domain.Package{
		ID:                model.ID,
		RecipientName:     model.RecipientName,
		Address:           model.Address,
		Status:            domain.PackageStatus(model.Status),
		CreatedAt:         model.CreatedAt,
		UpdatedAt:         model.UpdatedAt,
		EstimatedDelivery: model.EstimatedDelivery,
		CurrentLocation:   model.CurrentLocation,
		TrackingHistory:   trackingHistory,
	}
}
