package controllers

import (
	"net/http"

	"realestate-backend/models"
	"realestate-backend/repository"
	"realestate-backend/utils"

	"github.com/gin-gonic/gin"
)

type AuthController struct{}

func NewAuthController() *AuthController {
	return &AuthController{}
}

func (ac *AuthController) Login(c *gin.Context) {
	var req models.LoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"status":  "error",
			"message": "Email và mật khẩu không được để trống: " + err.Error(),
		})
		return
	}

	user, err := repository.GlobalStore.GetUserByEmail(req.Email)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{
			"status":  "error",
			"message": "Email hoặc mật khẩu không chính xác",
		})
		return
	}

	if !utils.CheckPasswordHash(req.Password, user.PasswordHash) {
		c.JSON(http.StatusUnauthorized, gin.H{
			"status":  "error",
			"message": "Email hoặc mật khẩu không chính xác",
		})
		return
	}

	// If landlord checkbox is checked, verify user role in database
	if req.IsLandlord {
		if user.Role != "landlord" && user.Role != "admin" {
			c.JSON(http.StatusForbidden, gin.H{
				"status":  "error",
				"message": "Tài khoản của bạn không phải là tài khoản Chủ nhà cho thuê. Vui lòng bỏ tích chọn 'Đăng nhập cho chủ nhà' hoặc đăng ký tài khoản Chủ nhà.",
			})
			return
		}
	}

	token, err := utils.GenerateJWTToken(user.ID.Hex(), user.Email, user.Role)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"status":  "error",
			"message": "Lỗi tạo token xác thực: " + err.Error(),
		})
		return
	}

	isAdmin := (user.Role == "admin")

	c.JSON(http.StatusOK, models.AuthResponse{
		Status:  "success",
		Token:   token,
		User:    *user,
		IsAdmin: isAdmin,
		Message: "Đăng nhập thành công!",
	})
}

func (ac *AuthController) Register(c *gin.Context) {
	var req models.RegisterRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"status":  "error",
			"message": "Thông tin đăng ký không hợp lệ: " + err.Error(),
		})
		return
	}

	// Check if user already exists
	_, err := repository.GlobalStore.GetUserByEmail(req.Email)
	if err == nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"status":  "error",
			"message": "Email này đã được sử dụng. Vui lòng chọn email khác hoặc Đăng nhập.",
		})
		return
	}

	role := req.Role
	if role != "landlord" && role != "tenant" {
		role = "tenant"
	}

	hashedPassword, err := utils.HashPassword(req.Password)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"status":  "error",
			"message": "Lỗi bảo mật mật khẩu: " + err.Error(),
		})
		return
	}

	user := models.User{
		Name:         req.Name,
		Email:        req.Email,
		Phone:        req.Phone,
		ZaloPhone:    req.Phone,
		PasswordHash: hashedPassword,
		Role:         role,
		Avatar:       "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80",
	}

	newUser, err := repository.GlobalStore.CreateUser(user)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"status":  "error",
			"message": "Không thể tạo tài khoản: " + err.Error(),
		})
		return
	}

	token, err := utils.GenerateJWTToken(newUser.ID.Hex(), newUser.Email, newUser.Role)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"status":  "error",
			"message": "Lỗi phát hành token: " + err.Error(),
		})
		return
	}

	isAdmin := (newUser.Role == "admin")

	c.JSON(http.StatusCreated, models.AuthResponse{
		Status:  "success",
		Token:   token,
		User:    newUser,
		IsAdmin: isAdmin,
		Message: "Đăng ký tài khoản thành công!",
	})
}

func (ac *AuthController) GetMe(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"status": "error", "message": "Chưa đăng nhập"})
		return
	}

	user, err := repository.GlobalStore.GetUserByID(userID.(string))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"status": "error", "message": "Không tìm thấy người dùng"})
		return
	}

	isAdmin := (user.Role == "admin")

	c.JSON(http.StatusOK, gin.H{
		"status":   "success",
		"user":     user,
		"is_admin": isAdmin,
	})
}
