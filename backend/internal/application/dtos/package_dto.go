package dtos

import (
	"backend/internal/core/domain"
	"time"
)

// CreatePackageRequest DTO para crear paquete
type CreatePackageRequest struct {
	RecipientName string `json:"recipientName" binding:"required,min=3,max=100"`
	Address       string `json:"address" binding:"required,min=10,max=200"`
}

// UpdateStatusRequest DTO para actualizar estado
type UpdateStatusRequest struct {
	Status   domain.PackageStatus `json:"status" binding:"required,oneof=CREATED EN_TRANSITO ENTREGADO"`
	Location string               `json:"location,omitempty"`
	Notes    string               `json:"notes,omitempty"`
}

// PackageResponse DTO para respuesta de paquete
type PackageResponse struct {
	ID                string     `json:"id"`
	RecipientName     string     `json:"recipientName"`
	Address           string     `json:"address"`
	Status            string     `json:"status"`
	CreatedAt         time.Time  `json:"createdAt"`
	UpdatedAt         time.Time  `json:"updatedAt"`
	EstimatedDelivery *time.Time `json:"estimatedDelivery,omitempty"`
	CurrentLocation   string     `json:"currentLocation,omitempty"`
}

// ToResponse convierte un domain.Package a PackageResponse
func ToResponse(pkg *domain.Package) PackageResponse {
	return PackageResponse{
		ID:                pkg.ID,
		RecipientName:     pkg.RecipientName,
		Address:           pkg.Address,
		Status:            string(pkg.Status),
		CreatedAt:         pkg.CreatedAt,
		UpdatedAt:         pkg.UpdatedAt,
		EstimatedDelivery: pkg.EstimatedDelivery,
		CurrentLocation:   pkg.CurrentLocation,
	}
}

// ToResponseSlice convierte un slice de domain.Package a PackageResponse
func ToResponseSlice(packages []*domain.Package) []PackageResponse {
	responses := make([]PackageResponse, len(packages))
	for i, pkg := range packages {
		responses[i] = ToResponse(pkg)
	}
	return responses
}
