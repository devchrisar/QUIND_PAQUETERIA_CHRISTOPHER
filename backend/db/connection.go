package db

import (
	"gorm.io/driver/sqlite"
	"gorm.io/gorm"
	"log"
)

var DB *gorm.DB

func DBconn() {
	var err error
	DB, err = gorm.Open(sqlite.Open("logitrack.db"), &gorm.Config{})
	if err != nil {
		log.Fatal(err)
	} else {
		log.Println("Database connection established")
	}
}
