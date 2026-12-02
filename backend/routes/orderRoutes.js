
// ============================================================
// FOODIEHUB - ORDER ROUTES
// ============================================================

const express = require("express");
const mongoose = require("mongoose");

const Order = require("../models/Order");
const Food = require("../models/Food");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const router = express.Router();

// DELIVERY CONFIGURATION
const DELIVERY_FEE = 35;
const FREE_DELIVERY_THRESHOLD = 300;


// ============================================================
// CREATE ORDER
// POST /api/orders
// ============================================================

router.post("/", authMiddleware, async (req, res) => {
    try {
        const {
            items,
            deliveryAddress,
            phone,
            paymentMethod
        } = req.body;

        // Validate cart
        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Your cart is empty."
            });
        }

        if (!deliveryAddress || !phone) {
            return res.status(400).json({
                success: false,
                message: "Delivery address and phone are required."
            });
        }

        if (!["COD", "UPI"].includes(paymentMethod)) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment method."
            });
        }

        // Validate item IDs and quantities
        for (const item of items) {
            if (!mongoose.Types.ObjectId.isValid(item.foodId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid food ID."
                });
            }

            if (
                !Number.isInteger(item.quantity) ||
                item.quantity < 1 ||
                item.quantity > 50
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid item quantity."
                });
            }
        }

        // Prevent duplicate food entries
        const foodIds = items.map(item =>
            item.foodId.toString()
        );

        const uniqueFoodIds = [...new Set(foodIds)];

        if (uniqueFoodIds.length !== foodIds.length) {
            return res.status(400).json({
                success: false,
                message: "Duplicate food items detected."
            });
        }

        // Fetch food from database
        const foods = await Food.find({
            _id: { $in: uniqueFoodIds },
            isAvailable: true
        });

        if (foods.length !== uniqueFoodIds.length) {
            return res.status(400).json({
                success: false,
                message: "Some food items are unavailable."
            });
        }

        // Ensure one restaurant per order
        const restaurantIds = [
            ...new Set(
                foods.map(food =>
                    food.restaurant.toString()
                )
            )
        ];

        if (restaurantIds.length !== 1) {
            return res.status(400).json({
                success: false,
                message: "Please order from one restaurant at a time."
            });
        }

        // Calculate subtotal using database prices
        let subtotal = 0;

        const orderItems = items.map(item => {
            const food = foods.find(f =>
                f._id.toString() === item.foodId.toString()
            );

            const itemTotal = food.price * item.quantity;

            subtotal += itemTotal;

            return {
                food: food._id,
                name: food.name,
                price: food.price,
                quantity: item.quantity,
                image: food.image || "",
                restaurant: food.restaurant
            };
        });

        // FREE DELIVERY RULE
        // Subtotal above ₹300 = FREE delivery
        // Subtotal ₹300 or below = ₹35 delivery

        const deliveryFee =
            subtotal > FREE_DELIVERY_THRESHOLD
                ? 0
                : DELIVERY_FEE;

        const total = subtotal + deliveryFee;

        // Save order
        const order = await Order.create({
            user: req.user.userId,
            items: orderItems,
            subtotal,
            deliveryFee,
            total,
            deliveryAddress,
            phone,
            paymentMethod,
            paymentStatus: "pending",
            orderStatus: "pending"
        });

        return res.status(201).json({
            success: true,
            message: "Order placed successfully!",
            order
        });

    } catch (error) {
        console.error("Create Order Error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong while placing your order."
        });
    }
});


// ============================================================
// GET MY ORDERS
// GET /api/orders/my
// ============================================================

router.get("/my", authMiddleware, async (req, res) => {
    try {
        const orders = await Order.find({
            user: req.user.userId
        })
            .populate("items.food", "name image category")
            .populate("items.restaurant", "name")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: orders.length,
            orders
        });

    } catch (error) {
        console.error("Fetch My Orders Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch your orders."
        });
    }
});


// ============================================================
// ADMIN - GET ALL ORDERS
// GET /api/orders
// ============================================================

router.get(
    "/",
    authMiddleware,
    adminMiddleware,
    async (req, res) => {
        try {
            const orders = await Order.find()
                .populate("user", "name email")
                .populate("items.food", "name image category")
                .populate("items.restaurant", "name")
                .sort({ createdAt: -1 });

            return res.status(200).json({
                success: true,
                count: orders.length,
                orders
            });

        } catch (error) {
            console.error("Fetch All Orders Error:", error);

            return res.status(500).json({
                success: false,
                message: "Unable to fetch orders."
            });
        }
    }
);


// ============================================================
// ADMIN - UPDATE ORDER STATUS
// PUT /api/orders/:id/status
// ============================================================

router.put(
    "/:id/status",
    authMiddleware,
    adminMiddleware,
    async (req, res) => {
        try {
            const { orderStatus } = req.body;
            const { id } = req.params;

            const allowedStatuses = [
                "pending",
                "confirmed",
                "preparing",
                "out_for_delivery",
                "delivered",
                "cancelled"
            ];

            // Validate order ID
            if (!mongoose.Types.ObjectId.isValid(id)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid order ID."
                });
            }

            // Validate status
            if (!allowedStatuses.includes(orderStatus)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid order status."
                });
            }

            const order = await Order.findById(id);

            if (!order) {
                return res.status(404).json({
                    success: false,
                    message: "Order not found."
                });
            }

            // Prevent changing completed/cancelled orders
            if (
                order.orderStatus === "delivered" ||
                order.orderStatus === "cancelled"
            ) {
                return res.status(400).json({
                    success: false,
                    message: `This order is already ${order.orderStatus} and cannot be changed.`
                });
            }

            // Update order status
            order.orderStatus = orderStatus;

            await order.save();

            return res.status(200).json({
                success: true,
                message: "Order status updated successfully.",
                order
            });

        } catch (error) {
            console.error("Update Order Status Error:", error);

            return res.status(500).json({
                success: false,
                message: "Unable to update order status."
            });
        }
    }
);


// ============================================================
// EXPORT ROUTER
// ============================================================

module.exports = router;
