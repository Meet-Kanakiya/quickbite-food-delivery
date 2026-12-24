# 🍔 QuickBite — Full-Stack Food Delivery Platform

<p align="center">
  A modern food delivery platform built with the MERN stack.
  <br />
  Connecting customers, restaurants, and administrators through one platform.
</p>

<p align="center">
  <a href="https://quickbite-frontend-phi.vercel.app/">
    <strong>🚀 Live Demo</strong>
  </a>
  &nbsp; • &nbsp;
  <a href="https://github.com/Meet-Kanakiya/quickbite-food-delivery">
    <strong>📂 GitHub Repository</strong>
  </a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/Node.js-Backend-339933?logo=node.js&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Express.js-API-000000?logo=express&logoColor=white" alt="Express" />
  <img src="https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb&logoColor=white" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Vite-Frontend-646CFF?logo=vite&logoColor=white" alt="Vite" />
</p>

---

## 📖 About the Project

**QuickBite** is a full-stack food delivery web application developed using MongoDB, Express.js, React.js, and Node.js.

It provides a complete food ordering ecosystem with three dedicated experiences:

- **Customer:** Discover restaurants, explore menus, manage carts, delivery addresses, and place food orders.
- **Restaurant Owner:** Manage restaurants, categories, food items, incoming orders, and business analytics.
- **Administrator:** Manage users, restaurant approvals, food categories, orders, and platform operations.

The project focuses on real-world full-stack development concepts, including REST API architecture, JWT authentication, role-based authorization, database management, and deployment.
---

## 📌 Table of Contents

- [Project Overview](#-project-overview)
- [Key Features](#-key-features)
- [User Roles](#-user-roles)
- [Technology Stack](#-technology-stack)
- [Project Architecture](#-project-architecture)
- [Project Structure](#-project-structure)
- [Installation and Setup](#-installation-and-setup)
- [Environment Variables](#-environment-variables)
- [API Modules](#-api-modules)
- [Authentication and Security](#-authentication-and-security)
- [Database Design](#-database-design)
- [Deployment](#-deployment)
- [Future Improvements](#-future-improvements)
- [Author](#-author)

---

## 🚀 Project Overview

**QuickBite** is a full-stack food delivery platform designed to simplify online food ordering and restaurant management.

The platform provides three dedicated interfaces:

1. **Customer Application:** Customers can explore restaurants, browse food menus, manage their cart, place orders, and track order status.
2. **Restaurant Owner Dashboard:** Restaurant owners can manage restaurant information, food categories, menu items, incoming orders, and business analytics.
3. **Admin Dashboard:** Administrators can manage users, restaurants, approvals, food categories, food items, orders, and platform information.

The application follows a modular architecture with a React frontend and a RESTful backend powered by Node.js and Express.js.

---

## ✨ Key Features

### 👤 Customer Application
- Customer registration and login.
- Secure JWT-based authentication.
- Browse available restaurants.
- Explore restaurant menus and food categories.
- View individual food details.
- Add and remove items from the shopping cart.
- Update food quantities.
- Manage delivery addresses.
- Place food orders.
- View order history and order details.
- Track order status.
- Responsive user interface.

### 🏪 Restaurant Owner Dashboard
- Secure restaurant owner authentication.
- Manage multiple restaurants.
- View restaurant dashboard and business metrics.
- Manage food categories.
- Add, update, and manage food items.
- Manage food availability.
- View incoming customer orders.
- Update order status according to permitted transitions.
- Manage restaurant information.
- View sales and order analytics.

### 🛡️ Admin Dashboard
- Secure administrator authentication.
- View platform dashboard.
- Manage registered users.
- View restaurant applications.
- Approve or reject restaurant applications.
- Manage restaurants.
- Manage food categories and food items.
- View and manage orders.
- Access platform analytics.
- Manage administrative settings.

---

## 👥 User Roles

| Role | Responsibilities |
|---|---|
| Customer | Browse restaurants, manage cart, place orders, and manage addresses. |
| Restaurant Owner | Manage restaurants, menus, categories, and customer orders. |
| Admin | Manage users, restaurants, approvals, orders, and platform operations. |

Each role has separate access permissions and protected application routes.

---

## 🛠️ Technology Stack

### Frontend
- React.js
- JavaScript (ES6+)
- Vite
- React Router
- Context API
- CSS3
- HTML5
- Axios (HTTP client, if used in the configured services)

### Backend
- Node.js
- Express.js
- JavaScript (ES Modules)
- RESTful APIs
- JWT Authentication
- bcrypt Password Hashing

### Database
- MongoDB
- MongoDB Atlas
- Mongoose ODM

### Development and Testing Tools
- Visual Studio Code
- Git
- GitHub
- Postman
- npm
- Anti-Gravity

---

## 🏗️ Project Architecture

QuickBite follows a client-server architecture.

```text
                 QUICKBITE
                     |
          +----------+----------+
          |                     |
      FRONTEND               BACKEND
          |                     |
      React.js              Node.js
          |                     |
        Vite                Express.js
          |                     |
    React Router           REST APIs
          |                     |
    Context API             Middleware
          |                     |
          +----------+----------+
                     |
                  MongoDB
                     |
                 Mongoose
```

The frontend communicates with the backend through RESTful API endpoints. The backend handles authentication, authorization, business logic, validation, and database operations.

---

## 📂 Project Structure

```text
QuickBite/
│
├── client/
│   ├── public/
│   │   └── images/
│   │
│   ├── src/
│   │   ├── components/
│   │   │   ├── address/
│   │   │   ├── admin/
│   │   │   ├── cart/
│   │   │   ├── common/
│   │   │   ├── food/
│   │   │   ├── layout/
│   │   │   ├── order/
│   │   │   ├── owner/
│   │   │   └── restaurant/
│   │   │
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   ├── auth/
│   │   │   ├── cart/
│   │   │   ├── checkout/
│   │   │   ├── food/
│   │   │   ├── home/
│   │   │   ├── orders/
│   │   │   ├── owner/
│   │   │   ├── profile/
│   │   │   ├── restaurant/
│   │   │   └── system/
│   │   │
│   │   ├── routes/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── scripts/
│   │   └── createAdmin.js
│   │
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   │
│   ├── package.json
│   └── .gitignore
│
├── docs/
│   ├── database-design.md
│   ├── features.md
│   └── project-roadmap.md
│
├── .gitignore
└── README.md
```

---

## ⚙️ Installation and Setup

Follow these steps to run QuickBite locally.

### Prerequisites

Install the following before starting:

- Node.js (LTS recommended)
- npm
- Git
- MongoDB Atlas account or local MongoDB installation
- Code editor (Visual Studio Code recommended)

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/QuickBite.git
```

Navigate into the project:

```bash
cd QuickBite
```

### 2. Configure the Backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory.

Configure the required environment variables as described below.

Start the backend using the development script configured in `server/package.json`:

```bash
npm run dev
```

### 3. Configure the Frontend

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` directory.

Add the frontend API configuration:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Start the frontend using the development script configured in `client/package.json`:

```bash
npm run dev
```

### 4. Access the Application

The Vite development server normally runs at:

```text
http://localhost:5173
```

The backend API normally runs at:

```text
http://localhost:5000
```

Actual ports depend on your environment configuration.

---

## 🔐 Environment Variables

Never commit actual environment files or production credentials to GitHub.

### Backend – `server/.env`

```env
PORT=5000

MONGODB_URI=your_mongodb_connection_string

JWT_SECRET=your_secure_jwt_secret

CLIENT_URL=http://localhost:5173
```

Add any additional variables required by the backend configuration.

### Frontend – `client/.env`

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

**Important:** Replace example values with your own configuration. Never expose database credentials, JWT secrets, or private API keys.

---

## 🔌 API Modules

The backend provides RESTful API modules for the platform.

| Module | Base Endpoint | Description |
|---|---|---|
| Authentication | `/api/auth` | Registration, login, and user authentication. |
| Addresses | `/api/addresses` | Address management. |
| Restaurants | `/api/restaurants` | Restaurant management and discovery. |
| Categories | `/api/categories` | Food category management. |
| Food | `/api/foods` | Food menu management. |
| Cart | `/api/cart` | Shopping cart operations. |
| Orders | `/api/orders` | Order creation and management. |
| Admin | `/api/admin` | Administrative operations. |

Refer to the backend route files for the complete endpoint list, HTTP methods, request bodies, and authorization requirements.

---

## 🔒 Authentication and Security

QuickBite implements security measures including:

- JWT-based authentication.
- Password hashing using bcrypt.
- Role-based access control.
- Protected frontend routes.
- Backend authentication middleware.
- Server-side request validation.
- User ownership verification.
- Restricted privileged account registration.
- Secure environment variable configuration.
- Restaurant approval management.

Privileged administrator accounts are provisioned through a restricted development CLI utility rather than public registration.

---

## 🗄️ Database Design

QuickBite uses MongoDB with Mongoose for database management.

The primary data models include:

| Model | Purpose |
|---|---|
| User | Stores customer, restaurant owner, and admin accounts. |
| Address | Stores customer delivery addresses. |
| Restaurant | Stores restaurant details and ownership. |
| Category | Stores restaurant food categories. |
| Food | Stores menu items and food details. |
| Cart | Stores customer shopping cart information. |
| Order | Stores customer orders and order status information. |

For additional database details, refer to:

`docs/database-design.md`

---

## 🌐 Deployment

QuickBite is designed for deployment using separate frontend and backend hosting services.

Suggested hosting architecture:

| Component | Hosting Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render or another Node.js hosting provider |
| Database | MongoDB Atlas |
| Source Code | GitHub |

### Deployment Overview

1. Push the complete project to GitHub.
2. Deploy the `client` directory as the frontend.
3. Deploy the `server` directory as the backend.
4. Configure MongoDB Atlas connection details.
5. Set production environment variables.
6. Configure backend CORS for the deployed frontend domain.
7. Update the frontend API URL to the deployed backend.
8. Test authentication, restaurant browsing, cart, and order operations.

Hosting availability, free-tier limits, and pricing depend on the provider's current policies.

---

## 🚧 Future Improvements

Potential improvements for future versions include:

- Online payment gateway integration.
- Real-time order tracking.
- Live order notifications.
- Image upload and cloud storage.
- Restaurant ratings and customer reviews.
- Search, sorting, and advanced filters.
- Discount coupons and promotional offers.
- Email and SMS notifications.
- Improved analytics and reporting.
- Progressive Web App (PWA) support.

These are planned enhancements and should not be considered completed features unless implemented.

---

## 🎯 Project Goals

The main objectives of QuickBite are:

- Build a complete MERN stack application.
- Implement real-world REST API architecture.
- Understand authentication and authorization.
- Work with MongoDB relationships and data models.
- Develop role-based dashboards.
- Implement end-to-end food ordering workflows.
- Practice full-stack development and deployment.

---

## 👨‍💻 Author

**Your Name**

Full Stack Developer | MERN Stack Developer

- GitHub: https://github.com/Meet-Kanakiya/quickbite-food-delivery
- LinkedIn: https://www.linkedin.com/meet-kanakiya-a5b951367

---

## 📄 License

This project is developed for educational and portfolio purposes.

Choose and add an appropriate open-source license before allowing others to reuse or distribute the project.

---

⭐ If you find this project interesting, consider giving the repository a star!

**QuickBite – Good Food. Fast Delivery. Great Experience.** 🍔
