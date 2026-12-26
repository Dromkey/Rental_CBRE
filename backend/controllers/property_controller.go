package controllers

import (
	"encoding/json"
	"net/http"
	"strconv"
	"strings"

	"realestate-backend/models"
	"realestate-backend/repository"
	"realestate-backend/utils"

	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/bson/primitive"
)

type PropertyController struct{}

func NewPropertyController() *PropertyController {
	return &PropertyController{}
}

func (pc *PropertyController) GetProperties(c *gin.Context) {
	var filter models.PropertyFilter

	filter.City = c.Query("city")
	filter.District = c.Query("district")
	filter.Type = c.Query("type")
	filter.Search = c.Query("search")
	filter.Sort = c.Query("sort")

	if minP := c.Query("min_price"); minP != "" {
		filter.MinPrice, _ = strconv.ParseFloat(minP, 64)
	}
	if maxP := c.Query("max_price"); maxP != "" {
		filter.MaxPrice, _ = strconv.ParseFloat(maxP, 64)
	}
	if minA := c.Query("min_area"); minA != "" {
		filter.MinArea, _ = strconv.ParseFloat(minA, 64)
	}

	properties := repository.GlobalStore.GetProperties(filter)

	c.JSON(http.StatusOK, gin.H{
		"status": "success",
		"total":  len(properties),
		"data":   properties,
	})
}

func (pc *PropertyController) GetPropertyByID(c *gin.Context) {
	id := c.Param("id")
	property, err := repository.GlobalStore.GetPropertyByID(id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"status":  "error",
			"message": "Không tìm thấy phòng trọ / căn hộ này",
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"status": "success",
		"data":   property,
	})
}

func (pc *PropertyController) GetMyProperties(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"status": "error", "message": "Chưa đăng nhập"})
		return
	}

	objID, err := primitive.ObjectIDFromHex(userID.(string))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"status": "error", "message": "ID người dùng không hợp lệ"})
		return
	}

	properties := repository.GlobalStore.GetPropertiesByLandlord(objID)

	c.JSON(http.StatusOK, gin.H{
		"status": "success",
		"total":  len(properties),
		"data":   properties,
	})
}

func (pc *PropertyController) CreateProperty(c *gin.Context) {
	var rawData map[string]interface{}
	if err := c.ShouldBindJSON(&rawData); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"status":  "error",
			"message": "Dữ liệu đăng tin không hợp lệ: " + err.Error(),
		})
		return
	}

	// Remove string ID and landlord fields from raw JSON if present
	delete(rawData, "id")
	delete(rawData, "_id")
	delete(rawData, "landlord_id")
	delete(rawData, "landlord")

	jsonBytes, err := json.Marshal(rawData)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"status": "error", "message": "Không thể mã hóa dữ liệu tin đăng"})
		return
	}

	var req models.Property
	if err := json.Unmarshal(jsonBytes, &req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"status": "error", "message": "Không thể giải mã dữ liệu tin đăng: " + err.Error()})
		return
	}

	userID, exists := c.Get("userID")
	if exists {
		if objID, err := primitive.ObjectIDFromHex(userID.(string)); err == nil {
			req.LandlordID = objID
		}
	}

	req.Status = "pending"

	newProp := repository.GlobalStore.CreateProperty(req)

	c.JSON(http.StatusCreated, gin.H{
		"status":  "success",
		"message": "Tạo bài đăng thành công! Bài đăng của bạn đã được gửi và đang chờ Admin duyệt.",
		"data":    newProp,
	})
}

func (pc *PropertyController) CreateInquiry(c *gin.Context) {
	var req models.CreateInquiryRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"status":  "error",
			"message": "Thông tin đặt lịch không hợp lệ (cần mã nhà, họ tên, số điện thoại): " + err.Error(),
		})
		return
	}

	prop, err := repository.GlobalStore.GetPropertyByID(req.PropertyID)
	if err != nil || prop == nil {
		c.JSON(http.StatusNotFound, gin.H{
			"status":  "error",
			"message": "Không tìm thấy phòng trọ / căn hộ theo mã nhà: " + req.PropertyID,
		})
		return
	}

	inq := models.Inquiry{
		PropertyID:      prop.ID,
		LandlordID:      prop.LandlordID,
		PropertyTitle:   prop.Title,
		PropertyAddress: prop.Address.FullAddress,
		Name:            strings.TrimSpace(req.Name),
		Phone:           strings.TrimSpace(req.Phone),
		Message:         strings.TrimSpace(req.Message),
		MoveInDate:      strings.TrimSpace(req.MoveInDate),
	}

	// Fallback if property record somehow lacked landlord_id
	if inq.LandlordID == primitive.NilObjectID && req.LandlordID != "" {
		if lID, err := primitive.ObjectIDFromHex(req.LandlordID); err == nil {
			inq.LandlordID = lID
		}
	}

	// Attach tenant_id automatically if the tenant is logged in
	if authHeader := c.GetHeader("Authorization"); authHeader != "" {
		parts := strings.SplitN(authHeader, " ", 2)
		if len(parts) == 2 && parts[0] == "Bearer" {
			if claims, err := utils.ValidateJWTToken(parts[1]); err == nil {
				if tID, err := primitive.ObjectIDFromHex(claims.UserID); err == nil {
					inq.TenantID = tID
				}
			}
		}
	}

	newInq, err := repository.GlobalStore.CreateInquiry(inq)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"status":  "error",
			"message": "Không thể lưu đơn đặt lịch vào MongoDB: " + err.Error(),
		})
		return
	}

	storage := "memory"
	msg := "Đã ghi nhận đơn đặt lịch trong RAM (MongoDB Server hiện chưa kết nối tại 127.0.0.1:27017)."
	if configInstanceConnected() {
		storage = "mongodb"
		msg = "Gửi yêu cầu đặt lịch thành công! Đã lưu vào MongoDB và chuyển tới chủ nhà."
	}

	c.JSON(http.StatusCreated, gin.H{
		"status":  "success",
		"storage": storage,
		"message": msg,
		"data":    newInq,
	})
}

func configInstanceConnected() bool {
	return repository.IsMongoConnected()
}

func (pc *PropertyController) GetMyInquiries(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"status": "error", "message": "Chưa đăng nhập"})
		return
	}

	objID, err := primitive.ObjectIDFromHex(userID.(string))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"status": "error", "message": "ID chủ nhà không hợp lệ"})
		return
	}

	roleVal, _ := c.Get("userRole")
	isAdmin := (roleVal == "admin")

	inquiries := repository.GlobalStore.GetInquiriesByLandlord(objID, isAdmin)

	c.JSON(http.StatusOK, gin.H{
		"status": "success",
		"total":  len(inquiries),
		"data":   inquiries,
	})
}

func (pc *PropertyController) UpdateInquiryStatus(c *gin.Context) {
	id := c.Param("id")
	var req struct {
		Status string `json:"status" binding:"required"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"status": "error", "message": "Trạng thái không hợp lệ"})
		return
	}

	allowed := map[string]bool{"pending": true, "contacted": true, "completed": true, "cancelled": true}
	if !allowed[req.Status] {
		c.JSON(http.StatusBadRequest, gin.H{"status": "error", "message": "Trạng thái chỉ nhận: pending, contacted, completed, cancelled"})
		return
	}

	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"status": "error", "message": "Chưa đăng nhập"})
		return
	}
	objID, err := primitive.ObjectIDFromHex(userID.(string))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"status": "error", "message": "ID chủ nhà không hợp lệ"})
		return
	}

	roleVal, _ := c.Get("userRole")
	isAdmin := (roleVal == "admin")

	if err := repository.GlobalStore.UpdateInquiryStatus(id, objID, isAdmin, req.Status); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"status": "error", "message": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"status":  "success",
		"message": "Đã cập nhật trạng thái đơn đặt lịch!",
	})
}

func (pc *PropertyController) MarkPropertyAsRented(c *gin.Context) {
	id := c.Param("id")
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"status": "error", "message": "Chưa đăng nhập"})
		return
	}

	prop, err := repository.GlobalStore.GetPropertyByID(id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"status": "error", "message": "Không tìm thấy phòng"})
		return
	}

	roleVal, _ := c.Get("userRole")
	isAdmin := (roleVal == "admin")
	if prop.LandlordID.Hex() != userID.(string) && !isAdmin {
		c.JSON(http.StatusForbidden, gin.H{"status": "error", "message": "Bạn không có quyền cập nhật phòng này"})
		return
	}

	var req struct {
		Status string `json:"status"`
	}
	_ = c.ShouldBindJSON(&req)
	newStatus := "rented"
	if req.Status == "approved" || req.Status == "available" {
		newStatus = "approved"
	}

	if err := repository.GlobalStore.UpdatePropertyStatus(id, newStatus); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"status": "error", "message": err.Error()})
		return
	}

	msg := "Đã đánh dấu phòng là Đã thuê!"
	if newStatus == "approved" {
		msg = "Đã mở lại phòng và đưa lên trang chủ thành công!"
	}

	c.JSON(http.StatusOK, gin.H{"status": "success", "message": msg})
}
