package models

import (
	"gorm.io/gorm"
	"time"
)

type Package struct {
	ID            string         `gorm:"primaryKey;type:uuid;default:uuid_generate_v4()" json:"id"`
	RecipientName string         `gorm:"not null" json:"recipientName"`
	Address       string         `gorm:"not null" json:"address"`
	Status        string         `gorm:"not null;default:'CREADO'" json:"status"`
	CreatedAt     time.Time      `gorm:"autoCreateTime" json:"createdAt"`
	UpdatedAt     time.Time      `json:"updatedAt"`
	DeletedAt     gorm.DeletedAt `gorm:"index" json:"-"`
}

// Validamos la transición de estado
func (p *Package) CanTransitionTo(newStatus string) bool {
	validTransitions := map[string][]string{
		"CREADO":      {"EN_TRANSITO"},
		"EN_TRANSITO": {"ENTREGADO"},
		"ENTREGADO":   {}, // No se puede cambiar desde ENTREGADO
	}
	allowed, ok := validTransitions[p.Status]
	if !ok {
		return false
	}
	for _, s := range allowed {
		if s == newStatus {
			return true
		}
	}
	return false
}
