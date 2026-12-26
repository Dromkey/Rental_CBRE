package controllers

import (
	"net/http"

	"realestate-backend/repository"

	"github.com/gin-gonic/gin"
)

type AdminController struct{}

func NewAdminController() *AdminController {
	return &AdminController{}
}

func (ac *AdminController) GetAdminProperties(c *gin.Context) {
	statusFilter := c.Query("status") // "pending", "approved", "rejected", "all"
	properties := repository.GlobalStore.GetAllPropertiesForAdmin(statusFilter)

	c.JSON(http.StatusOK, gin.H{
		"status": "success",
		"total":  len(properties),
		"data":   properties,
	})
}

func (ac *AdminController) UpdatePropertyStatus(c *gin.Context) {
	id := c.Param("id")
	var req struct {
		Status string `json:"status" binding:"required"` // "approved" hoặc "rejected"
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"status":  "error",
			"message": "Trạng thái không hợp lệ. Phải là 'approved' hoặc 'rejected'",
		})
		return
	}

	if req.Status != "approved" && req.Status != "rejected" && req.Status != "pending" {
		c.JSON(http.StatusBadRequest, gin.H{
			"status":  "error",
			"message": "Trạng thái chỉ có thể là 'approved', 'rejected' hoặc 'pending'",
		})
		return
	}

	err := repository.GlobalStore.UpdatePropertyStatus(id, req.Status)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"status":  "error",
			"message": "Cập nhật trạng thái thất bại: " + err.Error(),
		})
		return
	}

	msg := "Đã phê duyệt bài đăng!"
	if req.Status == "rejected" {
		msg = "Đã từ chối bài đăng!"
	}

	c.JSON(http.StatusOK, gin.H{
		"status":  "success",
		"message": msg,
	})
}

func (ac *AdminController) GetAllUsers(c *gin.Context) {
	users := repository.GlobalStore.GetAllUsers()
	c.JSON(http.StatusOK, gin.H{
		"status": "success",
		"total":  len(users),
		"data":   users,
	})
}

func (ac *AdminController) DeleteProperty(c *gin.Context) {
	id := c.Param("id")
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"status": "error", "message": "Chưa đăng nhập"})
		return
	}

	roleVal, _ := c.Get("userRole")
	isAdmin := (roleVal == "admin")

	prop, err := repository.GlobalStore.GetPropertyByID(id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"status": "error", "message": "Không tìm thấy bài đăng"})
		return
	}

	if prop.LandlordID.Hex() != userID.(string) && !isAdmin {
		c.JSON(http.StatusForbidden, gin.H{"status": "error", "message": "Bạn không có quyền xóa bài đăng này"})
		return
	}

	if err := repository.GlobalStore.DeleteProperty(id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"status": "error", "message": "Xóa bài đăng thất bại: " + err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"status": "success", "message": "Đã xóa bài đăng thành công!"})
}
