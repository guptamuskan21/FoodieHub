# 🍔 FoodieHub — Full-Stack Food Ordering Platform

A full-stack food ordering website built using **HTML, CSS, JavaScript, Node.js, Express.js, and MongoDB**.

FoodieHub provides customers with an online food ordering experience and gives administrators tools to manage restaurants, food items, and customer orders through a dedicated dashboard.

## 🌐 Live Demo

**[🚀 Visit FoodieHub — Live Customer Website](https://foodiehub-oqrd.onrender.com/)**

Explore the customer-facing application:

- Browse restaurants and food items.
- Search and explore the food menu.
- Add items to the shopping cart.
- Register and log in.
- Place orders and track their status.

> **Demo note:** The public live link is intended for the customer experience. Administrative operations are protected by backend authentication and authorization. The Render free-tier service may take some time to wake up after inactivity.

## 📌 Overview

FoodieHub is a web-based application developed to demonstrate practical full-stack web development.

The platform connects a customer-facing website with a backend REST API and MongoDB database. It includes authentication, role-based access, restaurant and food management, shopping cart functionality, checkout, and order tracking.

## ✨ Features

### 👤 Customer Features

- User registration and login.
- JWT-based authentication.
- Browse restaurants and available food items.
- View food details and prices.
- Search and filter food items by category.
- Add items to the shopping cart.
- Manage cart quantities and remove items.
- Checkout and place orders.
- View order history.
- Track order status.
- Automatic delivery fee calculation.
- Responsive desktop and mobile layouts.

### 🛠️ Admin Dashboard

- Protected admin access.
- Add, edit, and delete restaurants.
- Add, edit, and delete food items.
- Manage food availability.
- View customer orders.
- View order statistics.
- Update order status.
- Manage restaurant and food information.

### 💰 Delivery Fee System

| Order Subtotal | Delivery Fee |
|---|---:|
| ₹300 or below | ₹35 |
| Above ₹300 | Free |

Delivery charges are calculated by the backend during order placement.

## 🧰 Technology Stack

| Component | Technology |
|---|---|
| Frontend | HTML5, CSS3, JavaScript |
| Runtime | Node.js |
| Backend Framework | Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| Authentication | JSON Web Token (JWT) |
| Password Hashing | bcryptjs |
| Security | Helmet, express-rate-limit |
| API Testing | Postman |
| Version Control | Git and GitHub |
| Deployment | Render |
| Code Editor | Visual Studio Code |

## 📸 Screenshots

### 🖥️ Desktop Customer Preview

**Homepage**

![Desktop Homepage](screenshots/desktop-home.png)

**Restaurant Listings**

![Desktop Restaurants](screenshots/desktop-restaurants.png)

**Food Menu**

![Desktop Menu](screenshots/desktop-menu.png)

**Order Tracking**

![Desktop Orders](screenshots/desktop-orders.png)

### 📱 Mobile Responsive Preview

FoodieHub is optimized for mobile screens with compact cards and a two-column layout for restaurants and food items.

**Mobile Homepage and Restaurants**

![Mobile Homepage](screenshots/mobile-home.png)

**Mobile Food Categories and Menu**

![Mobile Menu](screenshots/mobile-menu.png)

**Mobile Order Tracking**

![Mobile Orders](screenshots/mobile-orders.png)

### ⚙️ Admin Dashboard Preview

**Admin Dashboard and Order Management**

![Admin Dashboard](screenshots/admin-dashboard.png)

**Food Management**

![Admin Food Management](screenshots/admin-food-management.png)

## 🏗️ Application Architecture

FoodieHub follows a frontend-backend architecture.

```text
                 CUSTOMER / ADMIN
                        |
                        v
                 FRONTEND WEBSITE
                  HTML / CSS / JS
                        |
                        v
                     REST API
                    Express.js
                        |
                        v
                   BACKEND LOGIC
                        |
             +----------+----------+
             |          |          |
             v          v          v
           Users   Restaurants   Foods
             |          |          |
             +----------+----------+
                        |
                        v
                      Orders
                        |
                        v
                      MongoDB
```

### Main Components

- **Frontend:** Handles the customer website, admin dashboard, and user interactions.
- **Backend:** Handles API requests, authentication, authorization, and application logic.
- **Database:** Stores user, restaurant, food, and order information.

## 📂 Project Structure

```text
FoodieHub/
│
├── backend/
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── adminMiddleware.js
│   │
│   ├── models/
│   │   ├── User.js
│   │   ├── Restaurant.js
│   │   ├── Food.js
│   │   └── Order.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── protectedRoutes.js
│   │   ├── restaurantRoutes.js
│   │   ├── foodRoutes.js
│   │   └── orderRoutes.js
│   │
│   ├── server.js
│   ├── package.json
│   └── .env
│
├── screenshots/
│   ├── admin-dashboard.png
│   ├── admin-food-management.png
│   ├── desktop-home.png
│   ├── desktop-restaurants.png
│   ├── desktop-menu.png
│   ├── desktop-orders.png
│   ├── mobile-home.png
│   ├── mobile-menu.png
│   └── mobile-orders.png
│
├── index.html
├── admin.html
├── admin-manage.html
├── admin-food.html
├── script.js
├── style.css
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites

- Node.js and npm.
- MongoDB Atlas account or local MongoDB installation.
- Git.
- Visual Studio Code.

### 1. Clone the Repository

```bash
git clone https://github.com/guptamuskan21/FoodieHub.git
```

### 2. Navigate to the Project

```bash
cd FoodieHub
```

### 3. Install Dependencies

```bash
cd backend
npm install
```

### 4. Configure Environment Variables

Create a `.env` file inside the `backend` directory.

Add your configuration:

```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_private_jwt_secret
```

Use your own MongoDB connection string and a strong, private JWT secret.

**Security:** Never commit your `.env` file, database credentials, or secret keys to GitHub.

### 5. Start the Backend

For normal execution:

```bash
npm start
```

For development with automatic restart:

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:5000
```

### 6. Run the Frontend

Open the root `index.html` file using the Visual Studio Code Live Server extension.

Keep the backend server running while using features that require API communication.

## 🔌 API Modules

The backend exposes the following API route groups:

| Module | Base Endpoint |
|---|---|
| Authentication | `/api/auth` |
| Protected Routes | `/api/protected` |
| Restaurants | `/api/restaurants` |
| Food Items | `/api/foods` |
| Orders | `/api/orders` |

### Health Check

```http
GET /api/health
```

Checks whether the API and database connection are available.

## 🔐 Security

FoodieHub incorporates:

- JWT-based authentication.
- Protected API routes.
- Role-based admin authorization middleware.
- Password hashing with bcryptjs.
- Login and registration rate limiting.
- Security headers using Helmet.
- Input validation and allowed-field filtering.
- Environment variables for sensitive configuration.
- Backend-side order price and delivery fee calculation.

## 🚀 Future Enhancements

- Integration with a real online payment gateway.
- Restaurant search and advanced filtering.
- Email and order notifications.
- Advanced order analytics.
- Further improvements to the customer experience.

## 🎯 Learning Outcomes

Through this project, I gained practical experience in:

- Full-stack web development.
- REST API development and integration.
- MongoDB database management.
- Authentication and authorization.
- CRUD operations.
- Backend business logic.
- Frontend-backend communication.
- Responsive web design.
- Git and GitHub version control.
- Application deployment.

## 👨‍💻 Author

**Muskan**

GitHub: [@guptamuskan21](https://github.com/guptamuskan21)

**Repository:** [FoodieHub](https://github.com/guptamuskan21/FoodieHub)

---

<p align="center">
  <strong>FoodieHub — Bringing food ordering and management together.</strong>
</p>