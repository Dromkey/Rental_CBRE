package models

import (
	"time"

	"go.mongodb.org/mongo-driver/bson/primitive"
)

type Inquiry struct {
	ID              primitive.ObjectID `json:"id,omitempty" bson:"_id,omitempty"`
	PropertyID      primitive.ObjectID `json:"property_id" bson:"property_id"`
	LandlordID      primitive.ObjectID `json:"landlord_id" bson:"landlord_id"`
	TenantID        primitive.ObjectID `json:"tenant_id,omitempty" bson:"tenant_id,omitempty"`
	PropertyTitle   string             `json:"property_title,omitempty" bson:"property_title,omitempty"`
	PropertyAddress string             `json:"property_address,omitempty" bson:"property_address,omitempty"`
	Name            string             `json:"name" bson:"name"`
	Phone           string             `json:"phone" bson:"phone"`
	Message         string             `json:"message" bson:"message"`
	MoveInDate      string             `json:"move_in_date" bson:"move_in_date"`
	Status          string             `json:"status" bson:"status"` // "pending", "contacted", "completed", "cancelled"
	CreatedAt       time.Time          `json:"created_at" bson:"created_at"`
	UpdatedAt       time.Time          `json:"updated_at,omitempty" bson:"updated_at,omitempty"`
}

type CreateInquiryRequest struct {
	PropertyID string `json:"property_id" binding:"required"`
	LandlordID string `json:"landlord_id"`
	Name       string `json:"name" binding:"required"`
	Phone      string `json:"phone" binding:"required"`
	Message    string `json:"message"`
	MoveInDate string `json:"move_in_date"`
}
