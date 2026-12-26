package main

import (
	"log"
	"os"

	"realestate-backend/config"
	"realestate-backend/repository"
	"realestate-backend/routes"
)

func main() {
	log.Println("🚀 Starting Real Estate Rental Backend (Golang + MongoDB Compass)...")

	// 1. Connect MongoDB (mongodb://localhost:27017 or env MONGO_URI)
	config.ConnectDB()

	// 2. Initialize Data Repository & Seed properties
	repository.InitStore()

	// 3. Setup Routes & CORS
	r := routes.SetupRouter()

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("⚡ Server running on http://localhost:%s", port)
	log.Printf("📊 MongoDB Compass status: Ready to connect at mongodb://127.0.0.1:27017")

	if err := r.Run(":" + port); err != nil {
		log.Fatalf("❌ Server failed to start: %v", err)
	}
}
