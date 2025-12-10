package ports

import (
	"backend/internal/core/domain"
	"context"
)

// PackageService define la interfaz para el servicio de paquetes
type PackageService interface {
	CreatePackage(ctx context.Context, recipientName, address string) (*domain.Package, error)
	GetAllPackages(ctx context.Context) ([]*domain.Package, error)
	GetPackageByID(ctx context.Context, id string) (*domain.Package, error)
	UpdatePackageStatus(ctx context.Context, id string, status domain.PackageStatus, location, notes string) (*domain.Package, error)
	DeletePackage(ctx context.Context, id string) error
}
