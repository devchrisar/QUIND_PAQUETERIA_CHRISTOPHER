package logger

import (
	"os"
	"time"

	"github.com/rs/zerolog"
)

var log zerolog.Logger

func SetupLogger() {
	// Configurar salida
	output := zerolog.ConsoleWriter{
		Out:        os.Stdout,
		TimeFormat: time.RFC3339,
	}

	log = zerolog.New(output).
		With().
		Timestamp().
		Logger()

	// Configurar nivel de log según entorno
	zerolog.SetGlobalLevel(zerolog.InfoLevel)
}

func Info(message string, args ...interface{}) {
	log.Info().Msgf(message, args...)
}

func Error(message string, args ...interface{}) {
	log.Error().Msgf(message, args...)
}
