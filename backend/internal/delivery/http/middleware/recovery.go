package middleware

import (
	"backend/pkg/logger"
	"github.com/labstack/echo/v4"
	"net/http"
)

func Recovery(next echo.HandlerFunc) echo.HandlerFunc {
	return func(c echo.Context) error {
		defer func() {
			if err := recover(); err != nil {
				logger.Error("Recovered from panic:", err)
				err := c.JSON(http.StatusInternalServerError, map[string]string{
					"error": "Error interno del servidor",
				})
				if err != nil {
					return
				}
			}
		}()
		return next(c)
	}
}
