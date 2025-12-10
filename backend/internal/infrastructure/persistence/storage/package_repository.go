package storage

import (
	"backend/internal/core/domain"
	"backend/internal/core/errors"
	"backend/internal/core/ports"
	"backend/pkg/logger"
	"context"

	"gorm.io/gorm"
)

type packageRepository struct {
	db *gorm.DB
}

func NewPackageRepository(db *gorm.DB) ports.PackageRepository {
	return &packageRepository{db: db}
}

func (r *packageRepository) Create(ctx context.Context, pkg *domain.Package) (*domain.Package, error) {
	// Convertir domain.Package a storage model
	gormPkg := ToGormModel(pkg)

	if err := r.db.WithContext(ctx).Create(gormPkg).Error; err != nil {
		logger.Error("Error al crear paquete:", err)
		return nil, errors.ErrDatabaseError
	}

	// Convertir de vuelta a domain
	return ToDomainModel(gormPkg), nil
}

func (r *packageRepository) FindAll(ctx context.Context) ([]*domain.Package, error) {
	var gormPackages []PackageModel
	if err := r.db.WithContext(ctx).Find(&gormPackages).Error; err != nil {
		logger.Error("Error al obtener paquetes:", err)
		return nil, errors.ErrDatabaseError
	}

	packages := make([]*domain.Package, len(gormPackages))
	for i, pkg := range gormPackages {
		packages[i] = ToDomainModel(&pkg)
	}

	return packages, nil
}

func (r *packageRepository) FindByID(ctx context.Context, id string) (*domain.Package, error) {
	var gormPkg PackageModel
	if err := r.db.WithContext(ctx).First(&gormPkg, "id = ?", id).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			return nil, errors.ErrPackageNotFound
		}
		logger.Error("Error al obtener paquete:", err)
		return nil, err
	}

	return ToDomainModel(&gormPkg), nil
}

func (r *packageRepository) Update(ctx context.Context, pkg *domain.Package) (*domain.Package, error) {
	gormPkg := ToGormModel(pkg)

	if err := r.db.WithContext(ctx).Save(gormPkg).Error; err != nil {
		logger.Error("Error al actualizar paquete:", err)
		return nil, errors.ErrDatabaseError
	}

	return ToDomainModel(gormPkg), nil
}

func (r *packageRepository) UpdateStatus(ctx context.Context, id string, status domain.PackageStatus, location, notes string) (*domain.Package, error) {
	// Obtener paquete primero
	pkg, err := r.FindByID(ctx, id)
	if err != nil {
		return nil, err
	}

	// Actualizar estado
	if err := pkg.UpdateStatus(status, location, notes); err != nil {
		return nil, err
	}

	// Guardar cambios
	return r.Update(ctx, pkg)
}

func (r *packageRepository) Delete(ctx context.Context, id string) error {
	if err := r.db.WithContext(ctx).Delete(&PackageModel{}, "id = ?", id).Error; err != nil {
		logger.Error("Error al eliminar paquete:", err)
		return errors.ErrDatabaseError
	}
	return nil
}
