package errors

import "errors"

var (
	ErrPackageNotFound         = errors.New("paquete no encontrado")
	ErrInvalidStatus           = errors.New("estado inválido")
	ErrInvalidInput            = errors.New("entrada inválida")
	ErrDatabaseError           = errors.New("error en la base de datos")
	ErrInvalidStatusTransition = errors.New("transición de estado no permitida")
)
