// FOODIEHUB - COMPLETE FRONTEND SCRIPT
// Backend: Express + MongoDB

// ================= CONFIGURATION =================

const API_BASE_URL = "https://foodiehub-backend-6sii.onrender.com/api";

const TOKEN_STORAGE_KEY = "foodiehub-token";
const USER_STORAGE_KEY = "foodiehub-user";
const CART_STORAGE_KEY = "foodiehub-cart";

// ================= STATE =================

let foodItems = [];
let cart = loadSavedCart();
let activeCategory = "all";
let activeRestaurant = null;

let authToken = localStorage.getItem(TOKEN_STORAGE_KEY);
let currentUser = loadSavedUser();

// Redirect an already logged-in admin to the admin dashboard
if (currentUser && currentUser.role === "admin") {
    window.location.replace("admin.html");
}

// ================= DOM ELEMENTS =================

const foodGrid = document.getElementById("food-grid");
const restaurantGrid = document.getElementById("restaurant-grid");
const searchInput = document.getElementById("search-input");

const cartItemsContainer = document.getElementById("cart-items");
const cartTotalElement = document.getElementById("cart-total");
const cartCountElement = document.getElementById("cart-count");

const checkoutButton = document.getElementById("checkout-btn");
const noResultsElement = document.getElementById("no-results");

// ============================================================
// STORAGE
// ============================================================

function loadSavedCart() {
    try {
        const savedCart = JSON.parse(
            localStorage.getItem(CART_STORAGE_KEY)
        );

        return Array.isArray(savedCart) ? savedCart : [];
    } catch (error) {
        return [];
    }
}

function saveCart() {
    localStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify(cart)
    );
}

function loadSavedUser() {
    try {
        return JSON.parse(
            localStorage.getItem(USER_STORAGE_KEY)
        );
    } catch (error) {
        return null;
    }
}

// ============================================================
// API HELPER
// ============================================================

async function apiRequest(endpoint, options = {}) {

    const headers = {
        ...(options.headers || {})
    };

    if (options.body && !headers["Content-Type"]) {
        headers["Content-Type"] = "application/json";
    }

    if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers
    });

    let data;

    try {
        data = await response.json();
    } catch (error) {
        data = {};
    }

    if (!response.ok) {
        throw new Error(
            data.message ||
            data.error ||
            `Request failed with status ${response.status}`
        );
    }

    return data;
}

// ============================================================
// AUTHENTICATION UI
// ============================================================

function updateAuthUI() {

    const authButton = document.getElementById("auth-btn");
    const userArea = document.getElementById("user-area");
    const userName = document.getElementById("user-name");

    if (authToken && currentUser) {

        if (authButton) {
            authButton.style.display = "none";
        }

        if (userArea) {
            userArea.style.display = "inline-flex";
        }

        if (userName) {
            userName.textContent =
                `Hi, ${currentUser.name || "User"}`;
        }

    } else {

        if (authButton) {
            authButton.style.display = "inline-block";
            authButton.textContent = "Login";
        }

        if (userArea) {
            userArea.style.display = "none";
        }
    }
}

// ============================================================
// LOGIN MODAL
// ============================================================

function openAuthModal() {

    const modal = document.getElementById("auth-modal");

    if (!modal) {
        console.error("Authentication modal not found.");
        return;
    }

    modal.style.display = "flex";
    showLoginForm();
}

function closeAuthModal() {

    const modal = document.getElementById("auth-modal");

    if (modal) {
        modal.style.display = "none";
    }
}

function showLoginForm() {

    const loginSection =
        document.getElementById("login-section");

    const registerSection =
        document.getElementById("register-section");

    const message =
        document.getElementById("auth-message");

    if (loginSection) {
        loginSection.style.display = "block";
    }

    if (registerSection) {
        registerSection.style.display = "none";
    }

    if (message) {
        message.textContent = "";
    }
}

function showRegisterForm() {

    const loginSection =
        document.getElementById("login-section");

    const registerSection =
        document.getElementById("register-section");

    const message =
        document.getElementById("auth-message");

    if (loginSection) {
        loginSection.style.display = "none";
    }

    if (registerSection) {
        registerSection.style.display = "block";
    }

    if (message) {
        message.textContent = "";
    }
}

// Connect navbar Login button to modal

const authButton = document.getElementById("auth-btn");

if (authButton) {
    authButton.addEventListener("click", openAuthModal);
}

// ============================================================
// LOGIN
// ============================================================

const loginForm = document.getElementById("login-form");

if (loginForm) {

    loginForm.addEventListener("submit", async event => {

        event.preventDefault();

        const email =
            document.getElementById("login-email")?.value.trim();

        const password =
            document.getElementById("login-password")?.value;

        const messageElement =
            document.getElementById("auth-message");

        const submitButton =
            document.getElementById("login-submit-btn");

        try {

            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent = "Logging in...";
            }

            if (messageElement) {
                messageElement.textContent = "";
            }

            const data = await apiRequest("/auth/login", {
                method: "POST",
                body: JSON.stringify({
                    email,
                    password
                })
            });

            if (!data.token) {
                throw new Error(
                    "Login response did not contain an authentication token."
                );
            }

            authToken = data.token;

            currentUser = data.user || {
                name: data.name || email,
                email: email,
                role: data.role || "user"
            };

            localStorage.setItem(
                TOKEN_STORAGE_KEY,
                authToken
            );

            localStorage.setItem(
                USER_STORAGE_KEY,
                JSON.stringify(currentUser)
            );

            updateAuthUI();

            // Redirect admin accounts to the admin dashboard
            if (currentUser.role === "admin") {
                window.location.href = "admin.html";
                return;
            }

            // Normal customer login
            loadMyOrders();

            if (messageElement) {
                messageElement.textContent = "Login successful!";
            }
            loginForm.reset();

            setTimeout(() => {
                closeAuthModal();
            }, 500);

        } catch (error) {

            console.error("Login error:", error);

            if (messageElement) {
                messageElement.textContent = error.message;
            } else {
                alert(error.message);
            }

        } finally {

            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = "Login";
            }
        }
    });
}

// ============================================================
// REGISTRATION
// ============================================================

const registerForm = document.getElementById("register-form");

if (registerForm) {

    registerForm.addEventListener("submit", async event => {

        event.preventDefault();

        const name =
            document.getElementById("register-name")?.value.trim();

        const email =
            document.getElementById("register-email")?.value.trim();

        const password =
            document.getElementById("register-password")?.value;

        const messageElement =
            document.getElementById("auth-message");

        const submitButton =
            document.getElementById("register-submit-btn");

        try {

            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent = "Creating account...";
            }

            if (messageElement) {
                messageElement.textContent = "";
            }

            await apiRequest("/auth/register", {
                method: "POST",
                body: JSON.stringify({
                    name,
                    email,
                    password
                })
            });

            if (messageElement) {
                messageElement.textContent =
                    "Account created successfully! Please log in.";
            }

            registerForm.reset();

            setTimeout(() => {

                showLoginForm();

                const loginEmail =
                    document.getElementById("login-email");

                if (loginEmail) {
                    loginEmail.value = email;
                }

            }, 1000);

        } catch (error) {

            console.error("Registration error:", error);

            if (messageElement) {
                messageElement.textContent = error.message;
            } else {
                alert(error.message);
            }

        } finally {

            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = "Create Account";
            }
        }
    });
}

// ============================================================
// LOGOUT
// ============================================================

const logoutButton = document.getElementById("logout-btn");

if (logoutButton) {

    logoutButton.addEventListener("click", () => {

        authToken = null;
        currentUser = null;

                localStorage.removeItem(TOKEN_STORAGE_KEY);
        localStorage.removeItem(USER_STORAGE_KEY);

        updateAuthUI();
        loadMyOrders();

        alert("You have been logged out.");
    });
}

// ============================================================
// LOAD RESTAURANTS FROM BACKEND
// ============================================================

function escapeHTML(value) {
    const replacements = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    };

    return String(value ?? "").replace(/[&<>"']/g, character => replacements[character]);
}

// ============================================================
// MY ORDERS + ORDER TRACKING
// ============================================================

async function loadMyOrders() {

    const container = document.getElementById("my-orders-list");

    if (!container) return;

    if (!authToken || !currentUser) {

        container.innerHTML = `
            <div class="orders-empty">
                <h3>Please login to view your orders</h3>
                <p>Your order history will appear here after you sign in.</p>
                <button type="button" onclick="openAuthModal()">Login</button>
            </div>
        `;

        return;
    }

    container.innerHTML = `
        <p class="orders-loading">
            Loading your orders...
        </p>
    `;

    try {

        const response = await apiRequest("/orders/my");

        const orders = Array.isArray(response)
            ? response
            : response.orders || response.data || [];

        renderMyOrders(orders);

    } catch (error) {

        console.error("My Orders loading error:", error);

        container.innerHTML = `
            <div class="orders-error">
                <p>Unable to load your orders.</p>
                <p>${escapeHTML(error.message)}</p>

                <button type="button" onclick="loadMyOrders()">
                    Try Again
                </button>
            </div>
        `;
    }
}


// ============================================================
// RENDER ORDERS + TRACKING
// ============================================================

function renderMyOrders(orders) {

    const container =
        document.getElementById("my-orders-list");

    if (!container) return;

    if (!Array.isArray(orders) || orders.length === 0) {

        container.innerHTML = `
            <div class="orders-empty">
                <h3>No orders yet 🍽️</h3>
                <p>Your placed orders will appear here.</p>
            </div>
        `;

        return;
    }

    const statusLabels = {
        pending: "Pending",
        confirmed: "Confirmed",
        preparing: "Preparing",
        out_for_delivery: "Out for Delivery",
        delivered: "Delivered",
        cancelled: "Cancelled"
    };

    const trackingSteps = [
        { key: "pending", label: "Order Placed", icon: "📝" },
        { key: "confirmed", label: "Confirmed", icon: "✅" },
        { key: "preparing", label: "Preparing", icon: "👨‍🍳" },
        { key: "out_for_delivery", label: "On the Way", icon: "🛵" },
        { key: "delivered", label: "Delivered", icon: "🎉" }
    ];

    container.innerHTML = orders.map(order => {

        const orderId = order._id || order.orderId || "Unknown";
        const shortId = String(orderId).slice(-8);

        const dateText = order.createdAt
            ? new Date(order.createdAt).toLocaleString("en-IN")
            : "Date unavailable";

        // Backend uses orderStatus, not only status.
        const status = String(
            order.orderStatus || order.status || "pending"
        ).toLowerCase();

        const statusLabel =
            statusLabels[status] ||
            status.replace(/_/g, " ");

        const items = Array.isArray(order.items)
            ? order.items
            : [];

        // TRACKING TIMELINE

        let trackingHTML;

        if (status === "cancelled") {

            trackingHTML = `
                <div class="order-tracking cancelled-tracking">
                    <h4>Order Progress</h4>

                    <div class="tracking-cancelled">
                        ❌ This order has been cancelled.
                    </div>
                </div>
            `;

        } else {

            const currentIndex =
                trackingSteps.findIndex(
                    step => step.key === status
                );

            trackingHTML = `
                <div class="order-tracking">
                    <h4>Order Progress</h4>

                    <div class="tracking-steps">

                        ${trackingSteps.map((step, index) => {

                            const completed =
                                currentIndex >= 0 &&
                                index <= currentIndex;

                            const current =
                                index === currentIndex;

                            return `
                                <div class="tracking-step
                                    ${completed ? "completed" : ""}
                                    ${current ? "current" : ""}">

                                    <div class="tracking-icon">
                                        ${step.icon}
                                    </div>

                                    <div class="tracking-label">
                                        ${step.label}
                                    </div>

                                </div>
                            `;

                        }).join("")}

                    </div>
                </div>
            `;
        }

        // ORDER ITEMS

        const itemsHTML = items.map(item => {

            const food = item.food || {};

            const name =
                food.name || item.name || "Food Item";

            const quantity =
                Number(item.quantity || 1);

            const price =
                Number(item.price ?? food.price ?? 0);

            return `
                <li>
                    <div class="order-item-name">
                        ${escapeHTML(name)} × ${quantity}
                    </div>

                    <span>
                        ₹${(price * quantity).toFixed(2)}
                    </span>
                </li>
            `;

        }).join("");

        // TOTALS

        const deliveryFee = Number(
            order.deliveryFee ??
            order.deliveryCharge ??
            35
        );

        const subtotal = Number(
            order.subtotal ??
            order.foodTotal ??
            items.reduce((sum, item) => {
                const food = item.food || {};

                return sum +
                    Number(item.price ?? food.price ?? 0) *
                    Number(item.quantity || 1);
            }, 0)
        );

        const total = Number(
            order.total ??
            order.totalAmount ??
            subtotal + deliveryFee
        );

        const payment =
            escapeHTML(order.paymentMethod || "Not specified");

        // ORDER CARD

        return `
            <article class="order-card">

                <div class="order-card-header">

                    <div class="order-heading-info">

                        <h3>
                            📦 Order #${escapeHTML(shortId)}
                        </h3>

                        <p class="order-date">
                            ${escapeHTML(dateText)}
                        </p>

                    </div>

                    <span class="order-status status-${escapeHTML(status)}">
                        ${escapeHTML(statusLabel)}
                    </span>

                </div>

                ${trackingHTML}

                <div class="order-items-wrapper">

                    <h4>Order Items</h4>

                    <ul class="order-items-list">
                        ${itemsHTML || "<li>No items found.</li>"}
                    </ul>

                </div>

                <div class="order-summary">

                    <p>
                        <span>Subtotal</span>
                        <span>₹${subtotal.toFixed(2)}</span>
                    </p>

                    <p>
                        <span>Delivery Fee</span>
                        <span>₹${deliveryFee.toFixed(2)}</span>
                    </p>

                    <p>
                        <span>Payment Method</span>
                        <span>${payment}</span>
                    </p>

                    <strong>
                        Total: ₹${total.toFixed(2)}
                    </strong>

                </div>

            </article>
        `;

    }).join("");
}


// Refresh orders when My Orders navigation is clicked

document.querySelectorAll('a[href="#my-orders"]').forEach(link => {

    link.addEventListener("click", () => {
        loadMyOrders();
    });

});

// ============================================================
// LOAD RESTAURANTS FROM BACKEND
// ============================================================

async function loadRestaurants() {

    if (!restaurantGrid) return;

    restaurantGrid.innerHTML = `
        <p class="loading-message">
            Loading restaurants...
        </p>
    `;

    try {

        const response = await apiRequest("/restaurants");

        const restaurants = Array.isArray(response)
            ? response
            : response.restaurants ||
              response.data ||
              response.items ||
              [];

        const activeRestaurants =
            restaurants.filter(restaurant =>
                restaurant.isActive !== false
            );

        if (activeRestaurants.length === 0) {

            restaurantGrid.innerHTML = `
                <p class="empty-restaurants">
                    No restaurants are available right now.
                </p>
            `;

            return;
        }

        restaurantGrid.innerHTML = "";

        activeRestaurants.forEach(restaurant => {

            const card = document.createElement("div");

            card.className = "restaurant-card";

            const image = escapeHTML(
                restaurant.image ||
                "https://placehold.co/600x400?text=FoodieHub+Restaurant"
            );

            const name = escapeHTML(
                restaurant.name || "Restaurant"
            );

            const cuisine = escapeHTML(
                restaurant.cuisine || "Various cuisines"
            );

            const rating = escapeHTML(
                restaurant.rating ?? "New"
            );

            const deliveryTime = escapeHTML(
                restaurant.deliveryTime || "30–40 min"
            );

            const restaurantId = escapeHTML(
                restaurant._id
            );

            card.innerHTML = `
                <img
                    src="${image}"
                    alt="${name}"
                    onerror="this.src='https://placehold.co/600x400?text=FoodieHub+Restaurant'"
                >

                <div class="restaurant-info">

                    <h3>${name}</h3>

                    <p>${cuisine}</p>

                    <div class="restaurant-meta">
                        <span>⭐ ${rating}</span>
                        <span>🕒 ${deliveryTime}</span>
                    </div>

                    <button
                        type="button"
                        class="restaurant-menu-btn"
                        data-restaurant-id="${restaurantId}"
                    >
                        View Menu
                    </button>

                </div>
            `;

            restaurantGrid.appendChild(card);
        });

    } catch (error) {

        console.error("Restaurant loading error:", error);

        restaurantGrid.innerHTML = `
            <p class="error-message">
                Unable to load restaurants.
                Please check the backend connection.
            </p>
        `;
    }
}


// RESTAURANT MENU BUTTONS

if (restaurantGrid) {

    restaurantGrid.addEventListener("click", event => {

        const button =
            event.target.closest(".restaurant-menu-btn");

        if (!button) return;

        const restaurantId =
            button.dataset.restaurantId;

        if (restaurantId) {
            filterRestaurant(restaurantId);
        }
    });
}

// ============================================================
// LOAD FOOD FROM BACKEND
// ============================================================

async function loadFoodItems() {

    try {

        const data = await apiRequest("/foods");

        foodItems = Array.isArray(data)
            ? data
            : data.foods ||
              data.items ||
              data.data ||
              [];

        foodItems = foodItems.filter(food =>
            food.isAvailable !== false
        );

        displayFood(foodItems);

        // Keep only cart products that still exist in the database.
        cart = cart.filter(cartItem =>
            foodItems.some(food =>
                String(food._id) === String(cartItem._id)
            )
        );

        saveCart();
        renderCart();

    } catch (error) {

        console.error("Food loading error:", error);

        if (foodGrid) {
            foodGrid.innerHTML = `
                <p class="error-message">
                    Unable to load food menu.
                    Please check if the FoodieHub backend is running.
                </p>
            `;
        }
    }
}


// ============================================================
// DISPLAY FOOD
// ============================================================

function displayFood(items) {

    if (!foodGrid) return;

    foodGrid.innerHTML = "";

    if (!items || items.length === 0) {

        if (noResultsElement) {
            noResultsElement.style.display = "block";
        }

        return;
    }

    if (noResultsElement) {
        noResultsElement.style.display = "none";
    }

    items.forEach(food => {

        const foodCard = document.createElement("div");
        foodCard.className = "food-card";

        foodCard.innerHTML = `
            <img
                src="${food.image || "https://placehold.co/500x300?text=FoodieHub"}"
                alt="${food.name || "Food item"}"
                onerror="this.src='https://placehold.co/500x300?text=FoodieHub+Food'"
            >

            <div class="food-info">

                <h3>${food.name || "Food Item"}</h3>

                <p class="rating">
                    ⭐ ${food.rating ?? "4.0"}
                </p>

                <p class="food-description">
                    ${food.description || ""}
                </p>

                <div class="food-bottom">

                    <span class="price">
                        ₹${food.price}
                    </span>

                    <button
                        class="add-to-cart-btn"
                        data-id="${food._id}"
                        type="button">
                        Add to Cart
                    </button>

                </div>

            </div>
        `;

        foodGrid.appendChild(foodCard);
    });
}


// ============================================================
// SEARCH AND FILTER
// ============================================================

function filterFood() {

    const searchTerm = searchInput
        ? searchInput.value.toLowerCase().trim()
        : "";

    const filteredFood = foodItems.filter(food => {

        const category =
            String(food.category || "").toLowerCase();

        const matchesCategory =
            activeCategory === "all" ||
            category === activeCategory.toLowerCase();

        const restaurantId =
            food.restaurant?._id ||
            food.restaurant;

        const matchesRestaurant =
            !activeRestaurant ||
            String(restaurantId) === String(activeRestaurant);

        const matchesSearch =
            String(food.name || "").toLowerCase().includes(searchTerm) ||
            String(food.description || "").toLowerCase().includes(searchTerm) ||
            category.includes(searchTerm);

        return matchesCategory &&
               matchesRestaurant &&
               matchesSearch;
    });

    displayFood(filteredFood);
}

if (searchInput) {
    searchInput.addEventListener("input", filterFood);
}


// ============================================================
// CATEGORY BUTTONS
// ============================================================

document.querySelectorAll(".category-card").forEach(categoryCard => {

    categoryCard.addEventListener("click", () => {

        const categoryFromAttribute =
            categoryCard.dataset.category;

        if (categoryFromAttribute) {

            activeCategory =
                categoryFromAttribute.toLowerCase();

        } else {

            const categoryText =
                categoryCard.innerText.toLowerCase();

            if (categoryText.includes("all")) {
                activeCategory = "all";
            } else if (categoryText.includes("pizza")) {
                activeCategory = "pizza";
            } else if (categoryText.includes("burger")) {
                activeCategory = "burgers";
            } else if (categoryText.includes("biryani")) {
                activeCategory = "biryani";
            } else if (categoryText.includes("indian")) {
                activeCategory = "indian";
            } else if (categoryText.includes("dessert")) {
                activeCategory = "desserts";
            } else if (categoryText.includes("fries")) {
                activeCategory = "fries";
            } else if (categoryText.includes("drink")) {
                activeCategory = "drinks";
            }
        }

        activeRestaurant = null;

        document.querySelectorAll(".category-card").forEach(card => {
            card.classList.remove("active");
        });

        categoryCard.classList.add("active");

        filterFood();
    });
});


// ============================================================
// RESTAURANT FILTER
// ============================================================

function filterRestaurant(restaurantId) {

    activeRestaurant = restaurantId;
    activeCategory = "all";

    if (searchInput) {
        searchInput.value = "";
    }

    document.querySelectorAll(".category-card").forEach(card => {
        card.classList.remove("active");
    });

    filterFood();

    const menuSection =
        document.getElementById("popular-food");

    if (menuSection) {
        menuSection.scrollIntoView({
            behavior: "smooth"
        });
    }
}


// ============================================================
// ADD TO CART
// ============================================================

if (foodGrid) {

    foodGrid.addEventListener("click", event => {

        const button =
            event.target.closest(".add-to-cart-btn");

        if (!button) return;

        const foodId = button.dataset.id;

        const selectedFood = foodItems.find(food =>
            String(food._id) === String(foodId)
        );

        if (!selectedFood) return;

        const existingItem = cart.find(item =>
            String(item._id) === String(foodId)
        );

        if (existingItem) {

            existingItem.quantity++;

        } else {

            cart.push({
                _id: selectedFood._id,
                name: selectedFood.name,
                price: selectedFood.price,
                image: selectedFood.image,
                restaurant: selectedFood.restaurant,
                quantity: 1
            });
        }

        saveCart();
        renderCart();
    });
}

// ============================================================
// DISPLAY CART
// ============================================================

function renderCart() {

    if (!cartItemsContainer) return;

    cartItemsContainer.innerHTML = "";

    if (cart.length === 0) {

        cartItemsContainer.innerHTML = `
            <p class="empty-cart">
                Your cart is empty. Add some delicious food!
            </p>
        `;
    }

    cart.forEach(item => {

        const cartItem = document.createElement("div");
        cartItem.className = "cart-item";

        cartItem.innerHTML = `
            <div class="cart-item-info">

                <strong>${item.name}</strong>

                <p class="price">
                    ₹${item.price} × ${item.quantity}
                </p>

            </div>

            <div class="cart-item-controls">

                <button
                    class="quantity-btn decrease-btn"
                    data-id="${item._id}"
                    type="button">
                    −
                </button>

                <span class="quantity">
                    ${item.quantity}
                </span>

                <button
                    class="quantity-btn increase-btn"
                    data-id="${item._id}"
                    type="button">
                    +
                </button>

                <button
                    class="remove-btn"
                    data-id="${item._id}"
                    type="button">
                    Remove
                </button>

            </div>
        `;

        cartItemsContainer.appendChild(cartItem);
    });

    updateCartTotal();
    updateCartCount();
}


// ============================================================
// CART CONTROLS
// ============================================================

if (cartItemsContainer) {

    cartItemsContainer.addEventListener("click", event => {

        const button =
            event.target.closest("button");

        if (!button) return;

        const foodId = button.dataset.id;

        if (!foodId) return;

        const cartItem = cart.find(item =>
            String(item._id) === String(foodId)
        );

        if (!cartItem) return;

        if (button.classList.contains("increase-btn")) {
            cartItem.quantity++;
        }

        if (button.classList.contains("decrease-btn")) {

            cartItem.quantity--;

            if (cartItem.quantity <= 0) {
                cart = cart.filter(item =>
                    String(item._id) !== String(foodId)
                );
            }
        }

        if (button.classList.contains("remove-btn")) {
            cart = cart.filter(item =>
                String(item._id) !== String(foodId)
            );
        }

        saveCart();
        renderCart();
    });
}


// ============================================================
// CART TOTAL
// ============================================================

function updateCartTotal() {

    const total = cart.reduce((sum, item) => {
        return sum + Number(item.price) * Number(item.quantity);
    }, 0);

    if (cartTotalElement) {
        cartTotalElement.textContent = total;
    }
}


// ============================================================
// CART COUNT
// ============================================================

function updateCartCount() {

    const totalItems = cart.reduce((sum, item) => {
        return sum + Number(item.quantity);
    }, 0);

    if (cartCountElement) {
        cartCountElement.textContent = totalItems;
    }
}


// ============================================================
// CHECKOUT
// ============================================================

function openCheckout() {

    if (cart.length === 0) {
        alert("Your cart is empty. Please add food first!");
        return;
    }

    if (!authToken || !currentUser) {
        alert("Please login before placing an order.");
        openAuthModal();
        return;
    }

    if (document.getElementById("checkout-overlay")) {
        return;
    }

    const subtotal = cart.reduce((sum, item) => {
        return sum + Number(item.price) * Number(item.quantity);
    }, 0);

    const deliveryFee = subtotal > 300 ? 0 : 35;
    const total = subtotal + deliveryFee;
    const estimatedTotal = subtotal + deliveryFee;

    const overlay = document.createElement("div");
    overlay.id = "checkout-overlay";

    overlay.style.cssText = `
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.65);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 99999;
        padding: 20px;
        overflow-y: auto;
    `;

    overlay.innerHTML = `

        <div id="checkout-modal" style="
            background: white;
            width: 100%;
            max-width: 520px;
            border-radius: 16px;
            padding: 25px;
            color: #222;
            position: relative;
            max-height: 90vh;
            overflow-y: auto;
            box-sizing: border-box;
        ">

            <button id="close-checkout" type="button" style="
                position: absolute;
                right: 15px;
                top: 15px;
                border: none;
                background: none;
                font-size: 25px;
                cursor: pointer;
            ">×</button>

            <h2 style="margin-top: 0;">Checkout</h2>

            <p>Complete your order details below.</p>

            <hr>

            <h3>Order Summary</h3>

            <div style="display:flex;justify-content:space-between;margin:8px 0;">
                <span>Subtotal</span>
                <strong>₹${subtotal}</strong>
            </div>

            <div style="display:flex;justify-content:space-between;margin:8px 0;">
                <span>Delivery Fee</span>
                <strong>₹${deliveryFee}</strong>
            </div>

            <div style="
                display:flex;
                justify-content:space-between;
                margin:12px 0;
                font-size:20px;
                font-weight:bold;
            ">
                <span>Estimated Total</span>
                <strong>₹${estimatedTotal}</strong>
            </div>

            <hr>

            <form id="checkout-form">

                <label style="display:block;margin-top:12px;">
                    Full Name
                </label>

                <input
                    type="text"
                    id="customer-name"
                    value="${currentUser.name || ""}"
                    placeholder="Enter your full name"
                    required
                    style="width:100%;padding:12px;margin-top:5px;box-sizing:border-box;"
                >

                <label style="display:block;margin-top:12px;">
                    Mobile Number
                </label>

                <input
                    type="tel"
                    id="customer-phone"
                    placeholder="10-digit mobile number"
                    maxlength="10"
                    required
                    style="width:100%;padding:12px;margin-top:5px;box-sizing:border-box;"
                >

                <label style="display:block;margin-top:12px;">
                    Delivery Address
                </label>

                <textarea
                    id="customer-address"
                    placeholder="Enter your complete delivery address"
                    rows="3"
                    required
                    style="width:100%;padding:12px;margin-top:5px;box-sizing:border-box;resize:vertical;"
                ></textarea>

                <label style="display:block;margin-top:12px;">
                    PIN Code
                </label>

                <input
                    type="text"
                    id="customer-pincode"
                    placeholder="6-digit PIN code"
                    maxlength="6"
                    required
                    style="width:100%;padding:12px;margin-top:5px;box-sizing:border-box;"
                >

                <label style="display:block;margin-top:15px;">
                    Payment Method
                </label>

                <select
                    id="payment-method"
                    required
                    style="width:100%;padding:12px;margin-top:5px;box-sizing:border-box;"
                >
                    <option value="COD">Cash on Delivery</option>
                    <option value="UPI">UPI (Demo Payment)</option>
                </select>

                <button id="place-order-btn" type="submit" style="
                    width:100%;
                    margin-top:20px;
                    padding:14px;
                    border:none;
                    border-radius:8px;
                    background:#ff6b35;
                    color:white;
                    font-size:16px;
                    font-weight:bold;
                    cursor:pointer;
                ">
                    Place Order
                </button>

            </form>

            <p style="font-size:12px;color:#777;margin-top:12px;text-align:center;">
                Demo checkout — no real payment will be processed.
            </p>

        </div>
    `;

    document.body.appendChild(overlay);


    // CLOSE CHECKOUT

    document.getElementById("close-checkout")
        .addEventListener("click", () => {
            overlay.remove();
        });


    // CLOSE WHEN CLICKING BACKGROUND

    overlay.addEventListener("click", event => {

        if (event.target === overlay) {
            overlay.remove();
        }
    });


    // ========================================================
    // PLACE ORDER
    // ========================================================

    const checkoutForm =
        document.getElementById("checkout-form");

    checkoutForm.addEventListener("submit", async event => {

        event.preventDefault();

        const name =
            document.getElementById("customer-name").value.trim();

        const phone =
            document.getElementById("customer-phone").value.trim();

        const address =
            document.getElementById("customer-address").value.trim();

        const pincode =
            document.getElementById("customer-pincode").value.trim();

        const paymentMethod =
            document.getElementById("payment-method").value;

        const placeOrderButton =
            document.getElementById("place-order-btn");


        // VALIDATION

        if (name.length < 2) {
            alert("Please enter a valid name.");
            return;
        }

        if (!/^[6-9]\d{9}$/.test(phone)) {
            alert("Please enter a valid 10-digit Indian mobile number.");
            return;
        }

        if (address.length < 10) {
            alert("Please enter a complete delivery address.");
            return;
        }

        if (!/^\d{6}$/.test(pincode)) {
            alert("Please enter a valid 6-digit PIN code.");
            return;
        }


        // ORDER PAYLOAD

        const orderPayload = {

            items: cart.map(item => ({
                foodId: item._id,
                quantity: item.quantity
            })),

            deliveryAddress:
                `${name}\n${address}\nPIN: ${pincode}`,

            phone: phone,

            paymentMethod: paymentMethod
        };


        try {

            placeOrderButton.disabled = true;
            placeOrderButton.textContent = "Placing Order...";

            const response = await apiRequest("/orders", {
                method: "POST",
                body: JSON.stringify(orderPayload)
            });

            // Clear cart only after order is successfully saved
            cart = [];

            saveCart();
            renderCart();

            overlay.remove();

            // Refresh My Orders after placing order
            loadMyOrders();

            const orderId =
                response.order?._id ||
                response._id ||
                response.orderId ||
                "Order Confirmed";

            alert(
                "Order placed successfully!\n\n" +
                "Order ID: " + orderId + "\n" +
                "Payment: " +
                (paymentMethod === "COD"
                    ? "Cash on Delivery"
                    : "UPI (Demo)") +
                "\n\nThank you for ordering from FoodieHub!"
            );

        } catch (error) {

            console.error("Order error:", error);

            alert(
                "Order failed!\n\n" +
                error.message +
                "\n\nYour cart has been preserved."
            );

            placeOrderButton.disabled = false;
            placeOrderButton.textContent = "Place Order";
        }
    });
}


// ============================================================
// CHECKOUT BUTTON
// ============================================================

if (checkoutButton) {
    checkoutButton.addEventListener("click", openCheckout);
}


// ============================================================
// INITIALIZATION
// ============================================================

updateAuthUI();
renderCart();
loadRestaurants();
loadFoodItems();
loadMyOrders();

console.log("FoodieHub script initialized successfully.");