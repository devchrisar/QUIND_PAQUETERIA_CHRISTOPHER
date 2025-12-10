package config

import (
	"github.com/joho/godotenv"
	"os"
)

type Config struct {
	Port string
	Env  string
}

func Load() *Config {
	err := godotenv.Load()
	if err != nil {
		panic("Error loading .env file")
	}

	return &Config{
		Port: os.Getenv("PORT"),
		Env:  os.Getenv("ENV"),
	}
}
