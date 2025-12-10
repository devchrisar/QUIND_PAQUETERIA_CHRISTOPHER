package validation

import (
	"regexp"
	"strings"
)

var (
	// Acepta letras unicode (con acentos) y espacios
	nameRegex = regexp.MustCompile(`^[\p{L}\s]+$`)

	// Acepta letras unicode, números, espacios y ., - , #
	addressRegex = regexp.MustCompile(`^[\p{L}0-9\s\.,#-]+$`)
)

func ValidateRecipientName(name string) bool {
	if len(name) < 3 || len(name) > 100 {
		return false
	}
	return nameRegex.MatchString(name)
}

func ValidateAddress(address string) bool {
	if len(address) < 10 || len(address) > 200 {
		return false
	}
	return addressRegex.MatchString(address)
}

func ValidateStatus(status string) bool {
	validStatuses := []string{"CREATED", "EN_TRANSITO", "ENTREGADO"}
	for _, validStatus := range validStatuses {
		if strings.EqualFold(status, validStatus) {
			return true
		}
	}
	return false
}
