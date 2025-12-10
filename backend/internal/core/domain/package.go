package domain

import (
	"time"

	"backend/internal/core/errors"
	"github.com/google/uuid"
)

type PackageStatus string

const (
	StatusCreated   PackageStatus = "CREATED"
	StatusInTransit PackageStatus = "EN_TRANSITO"
	StatusDelivered PackageStatus = "ENTREGADO"
)

type Package struct {
	ID                string          `json:"id"`
	RecipientName     string          `json:"recipientName"`
	Address           string          `json:"address"`
	Status            PackageStatus   `json:"status"`
	CreatedAt         time.Time       `json:"createdAt"`
	UpdatedAt         time.Time       `json:"updatedAt"`
	EstimatedDelivery *time.Time      `json:"estimatedDelivery,omitempty"`
	CurrentLocation   string          `json:"currentLocation,omitempty"`
	TrackingHistory   []TrackingEvent `json:"trackingHistory,omitempty"`
}

type TrackingEvent struct {
	ID        string        `json:"id"`
	PackageID string        `json:"packageId"`
	Status    PackageStatus `json:"status"`
	Location  string        `json:"location,omitempty"`
	Notes     string        `json:"notes,omitempty"`
	Timestamp time.Time     `json:"timestamp"`
}

func NewPackage(recipientName, address string) *Package {
	now := time.Now()
	estimated := now.Add(48 * time.Hour) // Entrega estimada en 48 horas

	return &Package{
		ID:                uuid.New().String(),
		RecipientName:     recipientName,
		Address:           address,
		Status:            StatusCreated,
		CreatedAt:         now,
		UpdatedAt:         now,
		EstimatedDelivery: &estimated,
		TrackingHistory: []TrackingEvent{
			{
				ID:        uuid.New().String(),
				PackageID: uuid.New().String(),
				Status:    StatusCreated,
				Timestamp: now,
				Notes:     "Paquete creado en el sistema",
			},
		},
	}
}

func (p *Package) CanTransitionTo(newStatus PackageStatus) bool {
	switch p.Status {
	case StatusCreated:
		return newStatus == StatusInTransit
	case StatusInTransit:
		return newStatus == StatusDelivered
	case StatusDelivered:
		return false
	default:
		return false
	}
}

func (p *Package) UpdateStatus(newStatus PackageStatus, location, notes string) error {
	if !p.CanTransitionTo(newStatus) {
		return errors.ErrInvalidStatusTransition
	}

	p.Status = newStatus
	p.UpdatedAt = time.Now()

	if location != "" {
		p.CurrentLocation = location
	}

	// Registrar en el historial
	event := TrackingEvent{
		ID:        uuid.New().String(),
		PackageID: p.ID,
		Status:    newStatus,
		Location:  location,
		Notes:     notes,
		Timestamp: time.Now(),
	}
	p.TrackingHistory = append(p.TrackingHistory, event)

	return nil
}
