package repository

import (
	"context"
	"errors"
	"log"
	"strings"
	"sync"
	"time"

	"realestate-backend/config"
	"realestate-backend/models"

	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
)

type Store struct {
	mu         sync.RWMutex
	properties []models.Property
	users      []models.User
	inquiries  []models.Inquiry
}

var GlobalStore *Store

func IsMongoConnected() bool {
	return config.Instance != nil
}

func InitStore() {
	GlobalStore = &Store{
		properties: getSeedProperties(),
		users:      getSeedUsers(),
		inquiries:  getSeedInquiries(),
	}

	// Seed MongoDB if connected and empty
	if config.Instance != nil {
		seedMongoDB(config.Instance.Database)
	}
}

func seedMongoDB(db *mongo.Database) {
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	// Always ensure seed users (Admin, Landlord, Tenant) exist in MongoDB users collection
	for _, u := range GlobalStore.users {
		count, _ := db.Collection("users").CountDocuments(ctx, bson.M{"email": strings.ToLower(u.Email)})
		if count == 0 {
			_, _ = db.Collection("users").InsertOne(ctx, u)
		}
	}

	// Resolve real persisted IDs from MongoDB so seeded properties & inquiries always link to real accounts
	realLandlordID := user1ID
	var landlordUser models.User
	if err := db.Collection("users").FindOne(ctx, bson.M{"email": "landlord@taharent.vn"}).Decode(&landlordUser); err == nil {
		realLandlordID = landlordUser.ID
	}

	realTenantID := tenantUserID
	var tenantUser models.User
	if err := db.Collection("users").FindOne(ctx, bson.M{"email": "tenant@taharent.vn"}).Decode(&tenantUser); err == nil {
		realTenantID = tenantUser.ID
	}

	propCount, _ := db.Collection("properties").CountDocuments(ctx, bson.M{})
	if propCount == 0 {
		for _, p := range GlobalStore.properties {
			p.LandlordID = realLandlordID
			_, _ = db.Collection("properties").InsertOne(ctx, p)
		}
		for _, inq := range GlobalStore.inquiries {
			inq.LandlordID = realLandlordID
			inq.TenantID = realTenantID
			_, _ = db.Collection("inquiries").InsertOne(ctx, inq)
		}
		return
	}

	// Self-heal any orphaned properties/inquiries whose landlord_id no longer exists in users collection
	validUserIDs := make(map[primitive.ObjectID]bool)
	userCursor, err := db.Collection("users").Find(ctx, bson.M{})
	if err == nil {
		var allUsers []models.User
		if err := userCursor.All(ctx, &allUsers); err == nil {
			for _, u := range allUsers {
				validUserIDs[u.ID] = true
			}
		}
	}

	propOwnerMap := make(map[primitive.ObjectID]primitive.ObjectID)
	propCursor, err := db.Collection("properties").Find(ctx, bson.M{})
	if err == nil {
		var allProps []models.Property
		if err := propCursor.All(ctx, &allProps); err == nil {
			for _, p := range allProps {
				ownerID := p.LandlordID
				if ownerID == primitive.NilObjectID || !validUserIDs[ownerID] {
					_, _ = db.Collection("properties").UpdateOne(
						ctx,
						bson.M{"_id": p.ID},
						bson.M{"$set": bson.M{"landlord_id": realLandlordID, "updated_at": time.Now()}},
					)
					ownerID = realLandlordID
					log.Printf("🔧 [MongoDB Self-Heal] Linked orphaned property %s -> landlord %s\n", p.ID.Hex(), realLandlordID.Hex())
				}
				propOwnerMap[p.ID] = ownerID
			}
		}
	}

	// Backfill missing/orphaned landlord_id on existing inquiries
	inqCursor, err := db.Collection("inquiries").Find(ctx, bson.M{})
	if err == nil {
		var allInqs []models.Inquiry
		if err := inqCursor.All(ctx, &allInqs); err == nil {
			for _, inq := range allInqs {
				if inq.LandlordID == primitive.NilObjectID || !validUserIDs[inq.LandlordID] {
					targetOwner := realLandlordID
					if owner, ok := propOwnerMap[inq.PropertyID]; ok {
						targetOwner = owner
					}
					_, _ = db.Collection("inquiries").UpdateOne(
						ctx,
						bson.M{"_id": inq.ID},
						bson.M{"$set": bson.M{"landlord_id": targetOwner, "updated_at": time.Now()}},
					)
					log.Printf("🔧 [MongoDB Self-Heal] Linked inquiry %s -> landlord %s\n", inq.ID.Hex(), targetOwner.Hex())
				}
			}
		}
	}
}

func (s *Store) GetProperties(filter models.PropertyFilter) []models.Property {
	if config.Instance != nil {
		ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()

		mongoFilter := bson.M{}
		// Default public view: only return approved properties
		mongoFilter["status"] = bson.M{"$in": []string{"approved", "rented"}}

		if filter.City != "" {
			mongoFilter["address.city"] = filter.City
		}
		if filter.District != "" {
			mongoFilter["address.district"] = filter.District
		}
		if filter.Type != "" {
			mongoFilter["type"] = filter.Type
		}
		if filter.MinPrice > 0 || filter.MaxPrice > 0 {
			priceFilter := bson.M{}
			if filter.MinPrice > 0 {
				priceFilter["$gte"] = filter.MinPrice
			}
			if filter.MaxPrice > 0 {
				priceFilter["$lte"] = filter.MaxPrice
			}
			mongoFilter["price"] = priceFilter
		}
		if filter.MinArea > 0 {
			mongoFilter["area"] = bson.M{"$gte": filter.MinArea}
		}

		if filter.Search != "" {
			searchRegex := primitive.Regex{Pattern: filter.Search, Options: "i"}
			mongoFilter["$or"] = []bson.M{
				{"title": searchRegex},
				{"address.full_address": searchRegex},
			}
		}

		findOptions := options.Find()
		if filter.Sort == "price_asc" {
			findOptions.SetSort(bson.D{{Key: "price", Value: 1}})
		} else if filter.Sort == "price_desc" {
			findOptions.SetSort(bson.D{{Key: "price", Value: -1}})
		} else {
			findOptions.SetSort(bson.D{{Key: "created_at", Value: -1}})
		}

		cursor, err := config.Instance.Database.Collection("properties").Find(ctx, mongoFilter, findOptions)
		if err == nil {
			results := make([]models.Property, 0)
			if err := cursor.All(ctx, &results); err == nil {
				for i := range results {
					normalizeProperty(&results[i])
					s.attachMongoLandlord(ctx, &results[i])
				}
				return results
			}
		}
	}

	// Memory fallback
	s.mu.RLock()
	defer s.mu.RUnlock()

	results := make([]models.Property, 0)
	for _, p := range s.properties {
		// Only approved or rented properties for public
		if p.Status != "approved" && p.Status != "rented" {
			continue
		}
		if filter.City != "" && p.Address.City != filter.City {
			continue
		}
		if filter.District != "" && p.Address.District != filter.District {
			continue
		}
		if filter.Type != "" && p.Type != filter.Type {
			continue
		}
		if filter.MinPrice > 0 && p.Price < filter.MinPrice {
			continue
		}
		if filter.MaxPrice > 0 && p.Price > filter.MaxPrice {
			continue
		}
		if filter.MinArea > 0 && p.Area < filter.MinArea {
			continue
		}
		if filter.Search != "" {
			searchLower := strings.ToLower(filter.Search)
			titleLower := strings.ToLower(p.Title)
			addrLower := strings.ToLower(p.Address.FullAddress)
			if !strings.Contains(titleLower, searchLower) && !strings.Contains(addrLower, searchLower) {
				continue
			}
		}

		// Attach Landlord summary
		for _, u := range s.users {
			if u.ID == p.LandlordID {
				p.Landlord = models.UserSummary{
					ID:        u.ID,
					Name:      u.Name,
					Phone:     u.Phone,
					ZaloPhone: u.ZaloPhone,
					Avatar:    u.Avatar,
				}
				break
			}
		}

		results = append(results, p)
	}

	return results
}

func (s *Store) GetAllPropertiesForAdmin(statusFilter string) []models.Property {
	if config.Instance != nil {
		ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()

		mongoFilter := bson.M{}
		if statusFilter != "" && statusFilter != "all" {
			mongoFilter["status"] = statusFilter
		}

		findOptions := options.Find().SetSort(bson.D{{Key: "created_at", Value: -1}})
		cursor, err := config.Instance.Database.Collection("properties").Find(ctx, mongoFilter, findOptions)
		if err == nil {
			results := make([]models.Property, 0)
			if err := cursor.All(ctx, &results); err == nil {
				for i := range results {
					normalizeProperty(&results[i])
					s.attachMongoLandlord(ctx, &results[i])
				}
				return results
			}
		}
	}

	s.mu.RLock()
	defer s.mu.RUnlock()

	results := make([]models.Property, 0)
	for _, p := range s.properties {
		if statusFilter != "" && statusFilter != "all" && p.Status != statusFilter {
			continue
		}
		for _, u := range s.users {
			if u.ID == p.LandlordID {
				p.Landlord = models.UserSummary{
					ID:        u.ID,
					Name:      u.Name,
					Phone:     u.Phone,
					ZaloPhone: u.ZaloPhone,
					Avatar:    u.Avatar,
				}
				break
			}
		}
		results = append(results, p)
	}
	return results
}

func (s *Store) GetPropertiesByLandlord(landlordID primitive.ObjectID) []models.Property {
	if config.Instance != nil {
		ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()

		mongoFilter := bson.M{"landlord_id": landlordID}
		findOptions := options.Find().SetSort(bson.D{{Key: "created_at", Value: -1}})
		cursor, err := config.Instance.Database.Collection("properties").Find(ctx, mongoFilter, findOptions)
		if err == nil {
			results := make([]models.Property, 0)
			if err := cursor.All(ctx, &results); err == nil {
				for i := range results {
					normalizeProperty(&results[i])
					s.attachMongoLandlord(ctx, &results[i])
				}
				return results
			}
		}
	}

	s.mu.RLock()
	defer s.mu.RUnlock()

	results := make([]models.Property, 0)
	for _, p := range s.properties {
		if p.LandlordID == landlordID {
			normalizeProperty(&p)
			for _, u := range s.users {
				if u.ID == p.LandlordID {
					p.Landlord = models.UserSummary{
						ID:        u.ID,
						Name:      u.Name,
						Phone:     u.Phone,
						ZaloPhone: u.ZaloPhone,
						Avatar:    u.Avatar,
					}
					break
				}
			}
			results = append(results, p)
		}
	}
	return results
}

func normalizeProperty(p *models.Property) {
	if p.Images == nil {
		p.Images = []string{}
	}
	if p.Amenities == nil {
		p.Amenities = []string{}
	}
}

func (s *Store) UpdatePropertyStatus(id string, status string) error {
	objID, hexErr := primitive.ObjectIDFromHex(id)

	if config.Instance != nil {
		ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()

		var filter bson.M
		if hexErr == nil {
			filter = bson.M{"_id": objID}
		} else {
			filter = bson.M{"_id": id}
		}

		res, err := config.Instance.Database.Collection("properties").UpdateOne(
			ctx,
			filter,
			bson.M{"$set": bson.M{"status": status, "updated_at": time.Now()}},
		)
		if err != nil {
			log.Printf("❌ [MongoDB UpdatePropertyStatus Error] id=%s err=%v\n", id, err)
			return err
		}
		if res.MatchedCount == 0 {
			log.Printf("⚠️ [MongoDB UpdatePropertyStatus] Not found id=%s\n", id)
			return errors.New("không tìm thấy bài đăng với ID: " + id)
		}
		log.Printf("✅ [MongoDB UpdatePropertyStatus] id=%s -> %s\n", id, status)
		return nil
	}

	if hexErr != nil {
		return hexErr
	}

	s.mu.Lock()
	defer s.mu.Unlock()

	for i := range s.properties {
		if s.properties[i].ID == objID {
			s.properties[i].Status = status
			s.properties[i].UpdatedAt = time.Now()
			return nil
		}
	}

	return errors.New("không tìm thấy bài đăng với ID: " + id)
}

func (s *Store) attachMongoLandlord(ctx context.Context, p *models.Property) {
	if config.Instance == nil || p.LandlordID == primitive.NilObjectID {
		return
	}
	var u models.User
	err := config.Instance.Database.Collection("users").FindOne(ctx, bson.M{"_id": p.LandlordID}).Decode(&u)
	if err == nil && u.ID != primitive.NilObjectID {
		p.Landlord = models.UserSummary{
			ID:        u.ID,
			Name:      u.Name,
			Phone:     u.Phone,
			ZaloPhone: u.ZaloPhone,
			Avatar:    u.Avatar,
		}
	}
}

func (s *Store) GetPropertyByID(id string) (*models.Property, error) {
	objID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return nil, err
	}

	if config.Instance != nil {
		ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()

		var p models.Property
		err := config.Instance.Database.Collection("properties").FindOne(ctx, bson.M{"_id": objID}).Decode(&p)
		if err == nil {
			s.attachMongoLandlord(ctx, &p)
			return &p, nil
		}
	}

	s.mu.RLock()
	defer s.mu.RUnlock()

	for _, p := range s.properties {
		if p.ID == objID {
			for _, u := range s.users {
				if u.ID == p.LandlordID {
					p.Landlord = models.UserSummary{
						ID:        u.ID,
						Name:      u.Name,
						Phone:     u.Phone,
						ZaloPhone: u.ZaloPhone,
						Avatar:    u.Avatar,
					}
					break
				}
			}
			return &p, nil
		}
	}

	return nil, mongo.ErrNoDocuments
}

func (s *Store) CreateProperty(p models.Property) models.Property {
	p.ID = primitive.NewObjectID()
	p.CreatedAt = time.Now()
	p.UpdatedAt = time.Now()
	// Set initial status to pending for Admin approval
	p.Status = "pending"

	if config.Instance != nil {
		ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()
		res, err := config.Instance.Database.Collection("properties").InsertOne(ctx, p)
		if err != nil {
			log.Println("❌ [MongoDB InsertOne Error]:", err)
		} else {
			log.Printf("✅ [MongoDB Success] Inserted property ID: %v\n", res.InsertedID)
		}
	}

	s.mu.Lock()
	s.properties = append([]models.Property{p}, s.properties...)
	s.mu.Unlock()

	return p
}

func (s *Store) CreateInquiry(inq models.Inquiry) (models.Inquiry, error) {
	inq.ID = primitive.NewObjectID()
	inq.CreatedAt = time.Now()
	inq.UpdatedAt = time.Now()
	inq.Status = "pending"

	if config.Instance != nil {
		ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()
		_, err := config.Instance.Database.Collection("inquiries").InsertOne(ctx, inq)
		if err != nil {
			log.Printf("❌ [MongoDB CreateInquiry Error] property_id=%s landlord_id=%s err=%v\n", inq.PropertyID.Hex(), inq.LandlordID.Hex(), err)
			return inq, err
		}
		log.Printf("✅ [MongoDB CreateInquiry] id=%s property_id=%s landlord_id=%s\n", inq.ID.Hex(), inq.PropertyID.Hex(), inq.LandlordID.Hex())
	}

	s.mu.Lock()
	s.inquiries = append([]models.Inquiry{inq}, s.inquiries...)
	s.mu.Unlock()

	return inq, nil
}

func (s *Store) DeleteProperty(id string) error {
	objID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return errors.New("mã bài đăng không hợp lệ")
	}

	s.mu.Lock()
	defer s.mu.Unlock()

	// Remove from in-memory slice
	for i, p := range s.properties {
		if p.ID.Hex() == id {
			s.properties = append(s.properties[:i], s.properties[i+1:]...)
			break
		}
	}

	// Remove from MongoDB if connected
	if config.Instance != nil {
		ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()
		_, err := config.Instance.Database.Collection("properties").DeleteOne(ctx, bson.M{"_id": objID})
		if err != nil {
			log.Printf("❌ [MongoDB DeleteProperty Error] id=%s err=%v\n", id, err)
			return err
		}
		log.Printf("✅ [MongoDB DeleteProperty] id=%s deleted from MongoDB\n", id)
	}

	return nil
}

func (s *Store) GetInquiriesByLandlord(landlordID primitive.ObjectID, includeAll bool) []models.Inquiry {
	// Build lookup map of properties owned by this landlord
	ownedProps := make(map[primitive.ObjectID]models.Property)
	var propList []models.Property
	if includeAll {
		propList = s.GetAllPropertiesForAdmin("all")
	} else {
		propList = s.GetPropertiesByLandlord(landlordID)
	}
	propIDs := make([]primitive.ObjectID, 0, len(propList))
	for _, p := range propList {
		ownedProps[p.ID] = p
		propIDs = append(propIDs, p.ID)
	}

	if config.Instance != nil {
		ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()

		findOptions := options.Find().SetSort(bson.D{{Key: "created_at", Value: -1}})
		
		// If admin, return all inquiries
		if includeAll {
			cursor, err := config.Instance.Database.Collection("inquiries").Find(ctx, bson.M{}, findOptions)
			if err == nil {
				results := make([]models.Inquiry, 0)
				if err := cursor.All(ctx, &results); err == nil {
					for i := range results {
						if prop, ok := ownedProps[results[i].PropertyID]; ok {
							if results[i].PropertyTitle == "" {
								results[i].PropertyTitle = prop.Title
							}
							if results[i].PropertyAddress == "" {
								results[i].PropertyAddress = prop.Address.FullAddress
							}
						}
					}
					return results
				}
			}
		}

		// Return only inquiries matching landlord_id, tenant_id, or property_id owned by this landlord
		orFilters := []bson.M{
			{"landlord_id": landlordID},
			{"tenant_id": landlordID},
		}
		if len(propIDs) > 0 {
			orFilters = append(orFilters, bson.M{"property_id": bson.M{"$in": propIDs}})
		}
		mongoFilter := bson.M{"$or": orFilters}

		cursor, err := config.Instance.Database.Collection("inquiries").Find(ctx, mongoFilter, findOptions)
		if err == nil {
			results := make([]models.Inquiry, 0)
			if err := cursor.All(ctx, &results); err == nil {
				for i := range results {
					if prop, ok := ownedProps[results[i].PropertyID]; ok {
						if results[i].LandlordID == primitive.NilObjectID {
							results[i].LandlordID = prop.LandlordID
						}
						if results[i].PropertyTitle == "" {
							results[i].PropertyTitle = prop.Title
						}
						if results[i].PropertyAddress == "" {
							results[i].PropertyAddress = prop.Address.FullAddress
						}
					}
				}
				return results
			}
		}
	}

	// Memory fallback
	s.mu.RLock()
	defer s.mu.RUnlock()

	results := make([]models.Inquiry, 0)
	for _, inq := range s.inquiries {
		prop, ownsProp := ownedProps[inq.PropertyID]
		if includeAll || inq.LandlordID == landlordID || inq.TenantID == landlordID || ownsProp {
			if ownsProp {
				if inq.LandlordID == primitive.NilObjectID {
					inq.LandlordID = prop.LandlordID
				}
				if inq.PropertyTitle == "" {
					inq.PropertyTitle = prop.Title
				}
				if inq.PropertyAddress == "" {
					inq.PropertyAddress = prop.Address.FullAddress
				}
			}
			results = append(results, inq)
		}
	}
	return results
}

func (s *Store) UpdateInquiryStatus(id string, landlordID primitive.ObjectID, isAdmin bool, status string) error {
	objID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return errors.New("mã đơn đặt lịch không hợp lệ")
	}

	if config.Instance != nil {
		ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()

		var inq models.Inquiry
		if err := config.Instance.Database.Collection("inquiries").FindOne(ctx, bson.M{"_id": objID}).Decode(&inq); err != nil {
			return errors.New("không tìm thấy đơn đặt lịch")
		}

		if !isAdmin {
			authorized := (inq.LandlordID == landlordID)
			if !authorized && inq.PropertyID != primitive.NilObjectID {
				if prop, err := s.GetPropertyByID(inq.PropertyID.Hex()); err == nil && prop.LandlordID == landlordID {
					authorized = true
				}
			}
			if !authorized {
				return errors.New("bạn không có quyền cập nhật đơn đặt lịch này")
			}
		}

		_, err = config.Instance.Database.Collection("inquiries").UpdateOne(
			ctx,
			bson.M{"_id": objID},
			bson.M{"$set": bson.M{"status": status, "updated_at": time.Now()}},
		)
		if err != nil {
			return err
		}
		return nil
	}

	s.mu.Lock()
	defer s.mu.Unlock()

	for i := range s.inquiries {
		if s.inquiries[i].ID == objID {
			if !isAdmin && s.inquiries[i].LandlordID != landlordID {
				return errors.New("bạn không có quyền cập nhật đơn đặt lịch này")
			}
			s.inquiries[i].Status = status
			s.inquiries[i].UpdatedAt = time.Now()
			return nil
		}
	}

	return errors.New("không tìm thấy đơn đặt lịch")
}

func (s *Store) GetUserByEmail(email string) (*models.User, error) {
	if config.Instance != nil {
		ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()

		var u models.User
		err := config.Instance.Database.Collection("users").FindOne(ctx, bson.M{"email": strings.ToLower(email)}).Decode(&u)
		if err == nil {
			return &u, nil
		}
	}

	s.mu.RLock()
	defer s.mu.RUnlock()

	for _, u := range s.users {
		if strings.EqualFold(u.Email, email) {
			return &u, nil
		}
	}

	return nil, errors.New("không tìm thấy người dùng")
}

func (s *Store) GetUserByID(id string) (*models.User, error) {
	objID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return nil, err
	}

	if config.Instance != nil {
		ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()

		var u models.User
		err := config.Instance.Database.Collection("users").FindOne(ctx, bson.M{"_id": objID}).Decode(&u)
		if err == nil {
			return &u, nil
		}
	}

	s.mu.RLock()
	defer s.mu.RUnlock()

	for _, u := range s.users {
		if u.ID == objID {
			return &u, nil
		}
	}

	return nil, errors.New("không tìm thấy người dùng")
}

func (s *Store) CreateUser(u models.User) (models.User, error) {
	u.ID = primitive.NewObjectID()
	u.Email = strings.ToLower(u.Email)
	u.CreatedAt = time.Now()
	u.UpdatedAt = time.Now()

	if u.Avatar == "" {
		u.Avatar = "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80"
	}

	if config.Instance != nil {
		ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()
		_, err := config.Instance.Database.Collection("users").InsertOne(ctx, u)
		if err != nil {
			return u, err
		}
	}

	s.mu.Lock()
	s.users = append(s.users, u)
	s.mu.Unlock()

	return u, nil
}

func (s *Store) GetAllUsers() []models.User {
	if config.Instance != nil {
		ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()

		cursor, err := config.Instance.Database.Collection("users").Find(ctx, bson.M{})
		if err == nil {
			var results []models.User
			if err := cursor.All(ctx, &results); err == nil {
				return results
			}
		}
	}

	s.mu.RLock()
	defer s.mu.RUnlock()

	return s.users
}
