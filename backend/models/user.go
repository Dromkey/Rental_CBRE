package models

import (
	"time"

	"go.mongodb.org/mongo-driver/bson/primitive"
)

type User struct {
	ID           primitive.ObjectID `json:"id,omitempty" bson:"_id,omitempty"`
	Name         string             `json:"name" bson:"name"`
	Email        string             `json:"email" bson:"email"`
	Phone        string             `json:"phone" bson:"phone"`
	PasswordHash string             `json:"-" bson:"password_hash"`
	Role         string             `json:"role" bson:"role"` // "tenant", "landlord", "admin"
	Avatar       string             `json:"avatar" bson:"avatar"`
	ZaloPhone    string             `json:"zalo_phone" bson:"zalo_phone"`
	CreatedAt    time.Time          `json:"created_at" bson:"created_at"`
	UpdatedAt    time.Time          `json:"updated_at" bson:"updated_at"`
}

type UserSummary struct {
	ID        primitive.ObjectID `json:"id" bson:"_id"`
	Name      string             `json:"name" bson:"name"`
	Phone     string             `json:"phone" bson:"phone"`
	ZaloPhone string             `json:"zalo_phone" bson:"zalo_phone"`
	Avatar    string             `json:"avatar" bson:"avatar"`
}

type LoginRequest struct {
	Email      string `json:"email" binding:"required,email"`
	Password   string `json:"password" binding:"required"`
	IsLandlord bool   `json:"is_landlord"`
}

type RegisterRequest struct {
	Name     string `json:"name" binding:"required"`
	Email    string `json:"email" binding:"required,email"`
	Phone    string `json:"phone" binding:"required"`
	Password string `json:"password" binding:"required,min=6"`
	Role     string `json:"role"` // "tenant" hoặc "landlord"
}

type AuthResponse struct {
	Status  string `json:"status"`
	Token   string `json:"token"`
	User    User   `json:"user"`
	IsAdmin bool   `json:"is_admin"`
	Message string `json:"message,omitempty"`
}
