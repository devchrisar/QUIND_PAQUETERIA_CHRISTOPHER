package ports

import (
	"backend/internal/core/domain"
	"context"
)

// PackageRepository define la interfaz para el repositorio de paquetes
type PackageRepository interface {
	Create(ctx context.Context, pkg *domain.Package) (*domain.Package, error)
	FindAll(ctx context.Context) ([]*domain.Package, error)
	FindByID(ctx context.Context, id string) (*domain.Package, error)
	Update(ctx context.Context, pkg *domain.Package) (*domain.Package, error)
	UpdateStatus(ctx context.Context, id string, status domain.PackageStatus, location, notes string) (*domain.Package, error)
	Delete(ctx context.Context, id string) error
}
