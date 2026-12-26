package config

import (
	"context"
	"log"
	"os"
	"time"

	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
)

type DB struct {
	Client   *mongo.Client
	Database *mongo.Database
}

var Instance *DB

func ConnectDB() *DB {
	mongoURI := os.Getenv("MONGO_URI")
	if mongoURI == "" {
		// Use 127.0.0.1 (IPv4) to avoid Windows resolving localhost to ::1 (IPv6) where MongoDB may not listen
		mongoURI = "mongodb://127.0.0.1:27017"
	}

	dbName := os.Getenv("MONGO_DB")
	if dbName == "" {
		dbName = "taha_rental_db"
	}

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	log.Printf("Connecting to MongoDB at %s (Database: %s)...", mongoURI, dbName)
	clientOpts := options.Client().ApplyURI(mongoURI)

	client, err := mongo.Connect(ctx, clientOpts)
	if err != nil {
		log.Printf("⚠️ MongoDB Warning: Unable to initialize client: %v", err)
		return nil
	}

	err = client.Ping(ctx, nil)
	if err != nil {
		log.Printf("⚠️ MongoDB Compass Note: Local MongoDB server not reachable at %s. Running in Hybrid Mock Mode.", mongoURI)
		return nil
	}

	log.Println("✅ Successfully connected to MongoDB Server! Data visible in MongoDB Compass.")

	db := client.Database(dbName)
	Instance = &DB{
		Client:   client,
		Database: db,
	}

	// Create 2dsphere index for location based queries
	createIndexes(db)

	return Instance
}

func createIndexes(db *mongo.Database) {
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	// Location index for properties
	locationIndex := mongo.IndexModel{
		Keys: bson.D{{Key: "address.location", Value: "2dsphere"}},
	}
	_, _ = db.Collection("properties").Indexes().CreateOne(ctx, locationIndex)

	// Unique email index for users
	userEmailIndex := mongo.IndexModel{
		Keys:    bson.D{{Key: "email", Value: 1}},
		Options: options.Index().SetUnique(true),
	}
	_, _ = db.Collection("users").Indexes().CreateOne(ctx, userEmailIndex)
}
