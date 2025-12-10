package services

import (
	"backend/internal/core/domain"
	"backend/internal/core/errors"
	"backend/internal/core/ports"
	"backend/internal/delivery/validation"
	"backend/pkg/logger"
	"context"
)

type packageService struct {
	repo ports.PackageRepository
}

func NewPackageService(repo ports.PackageRepository) ports.PackageService {
	return &packageService{repo: repo}
}

func (s *packageService) CreatePackage(ctx context.Context, recipientName, address string) (*domain.Package, error) {
	// Validar entrada
	if !validation.ValidateRecipientName(recipientName) || !validation.ValidateAddress(address) {
		return nil, errors.ErrInvalidInput
	}

	// Crear nuevo paquete
	pkg := domain.NewPackage(recipientName, address)

	// Guardar en repositorio
	createdPkg, err := s.repo.Create(ctx, pkg)
	if err != nil {
		logger.Error("Error al crear paquete en servicio:", err)
		return nil, err
	}

	logger.Info("Paquete creado:", createdPkg.ID)
	return createdPkg, nil
}

func (s *packageService) GetAllPackages(ctx context.Context) ([]*domain.Package, error) {
	packages, err := s.repo.FindAll(ctx)
	if err != nil {
		logger.Error("Error al obtener paquetes en servicio:", err)
		return nil, err
	}

	return packages, nil
}

func (s *packageService) GetPackageByID(ctx context.Context, id string) (*domain.Package, error) {
	pkg, err := s.repo.FindByID(ctx, id)
	if err != nil {
		logger.Error("Error al obtener paquete en servicio:", err)
		return nil, err
	}

	return pkg, nil
}

func (s *packageService) UpdatePackageStatus(ctx context.Context, id string, status domain.PackageStatus, location, notes string) (*domain.Package, error) {
	// Validar estado
	if !validation.ValidateStatus(string(status)) {
		return nil, errors.ErrInvalidStatus
	}

	// Actualizar estado
	updatedPkg, err := s.repo.UpdateStatus(ctx, id, status, location, notes)
	if err != nil {
		logger.Error("Error al actualizar estado en servicio:", err)
		return nil, err
	}

	logger.Info("Estado actualizado para paquete:", id)
	return updatedPkg, nil
}

func (s *packageService) DeletePackage(ctx context.Context, id string) error {
	err := s.repo.Delete(ctx, id)
	if err != nil {
		logger.Error("Error al eliminar paquete en servicio:", err)
		return err
	}

	logger.Info("Paquete eliminado:", id)
	return nil
}
