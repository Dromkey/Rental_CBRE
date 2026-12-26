package routes

import (
	"realestate-backend/controllers"
	"realestate-backend/middleware"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

func SetupRouter() *gin.Engine {
	r := gin.Default()

	// CORS Config
	config := cors.DefaultConfig()
	config.AllowAllOrigins = true
	config.AllowHeaders = []string{"Origin", "Content-Length", "Content-Type", "Authorization"}
	r.Use(cors.New(config))

	propCtrl := controllers.NewPropertyController()
	authCtrl := controllers.NewAuthController()
	adminCtrl := controllers.NewAdminController()

	api := r.Group("/api/v1")
	{
		// Public Endpoints
		api.GET("/properties", propCtrl.GetProperties)
		api.GET("/properties/:id", propCtrl.GetPropertyByID)
		api.POST("/inquiries", propCtrl.CreateInquiry)

		// Auth Public Endpoints
		api.POST("/auth/login", authCtrl.Login)
		api.POST("/auth/register", authCtrl.Register)

		// Protected Auth User Endpoints
		protected := api.Group("")
		protected.Use(middleware.AuthMiddleware())
		{
			protected.GET("/auth/me", authCtrl.GetMe)
			protected.GET("/inquiries", propCtrl.GetMyInquiries)
		}

		// Landlord Protected Endpoints (Landlord or Admin)
		landlordRoutes := api.Group("/landlord")
		landlordRoutes.Use(middleware.AuthMiddleware(), middleware.RequireRole("landlord", "admin"))
		{
			landlordRoutes.POST("/properties", propCtrl.CreateProperty)
			landlordRoutes.GET("/properties", propCtrl.GetMyProperties)
			landlordRoutes.DELETE("/properties/:id", adminCtrl.DeleteProperty)
			landlordRoutes.GET("/inquiries", propCtrl.GetMyInquiries)
			landlordRoutes.PUT("/inquiries/:id/status", propCtrl.UpdateInquiryStatus)
			landlordRoutes.PUT("/properties/:id/rent", propCtrl.MarkPropertyAsRented)
		}

		// Admin Protected Endpoints (Admin only)
				adminRoutes := api.Group("/admin")
				adminRoutes.Use(middleware.AuthMiddleware(), middleware.RequireRole("admin"))
				{
					adminRoutes.GET("/properties", adminCtrl.GetAdminProperties)
					adminRoutes.PUT("/properties/:id/status", adminCtrl.UpdatePropertyStatus)
					adminRoutes.DELETE("/properties/:id", adminCtrl.DeleteProperty)
					adminRoutes.GET("/users", adminCtrl.GetAllUsers)
				}
	}

	return r
}
