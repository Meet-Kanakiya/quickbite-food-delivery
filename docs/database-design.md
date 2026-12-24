# QuickBite Database Design

## Project

QuickBite is a Food Delivery Platform built using:

- Next.js
- Node.js
- Express.js
- MongoDB
- Mongoose

---

# Collections

1. Users
2. Addresses
3. Restaurants
4. Categories
5. Foods
6. Cart
7. Orders
8. Reviews

---

# 1. Users

Purpose:
Store all user accounts.

Fields

- _id
- name
- email
- password
- phoneNumber
- profileImage
- role
- isEmailVerified
- isActive
- createdAt
- updatedAt

Relationship

User
│
├── Addresses
├── Cart
├── Orders
└── Reviews

---

# 2. Addresses

Purpose:
Store multiple delivery addresses for a user.

Fields

- _id
- userId
- label
- fullAddress
- city
- state
- pincode
- landmark
- isDefault
- createdAt
- updatedAt

Relationship

User (1)
│
▼
Many Addresses

---

# 3. Restaurants

Purpose:
Store restaurant information.

Fields

- _id
- ownerId
- restaurantName
- description
- logo
- coverImage
- phoneNumber
- address
- rating
- openingTime
- closingTime
- isOpen
- createdAt
- updatedAt

Relationship

Restaurant (1)

↓

Many Foods

---

# 4. Categories

Purpose:
Store food categories.

Fields

- _id
- name
- description
- image
- isActive
- createdAt
- updatedAt

Relationship

Category (1)

↓

Many Foods

---

# 5. Foods

Purpose:
Store all food items.

Fields

- _id
- restaurantId
- categoryId
- foodName
- description
- image
- price
- rating
- isAvailable
- createdAt
- updatedAt

Relationship

Restaurant (1)

↓

Many Foods

Category (1)

↓

Many Foods

---

# 6. Cart

Purpose:
Store temporary shopping cart items.

Fields

- _id
- userId
- foodId
- quantity
- priceAtAddedTime
- createdAt
- updatedAt

Relationship

User (1)

↓

Many Cart Items

Food (1)

↓

Many Cart Items

---

# 7. Orders

Purpose:
Store completed order history.

Fields

- _id
- userId
- restaurantId
- deliveryAddress
- phoneNumber
- items
- totalAmount
- paymentMethod
- paymentStatus
- orderStatus
- createdAt
- updatedAt

Order Status

- Pending
- Confirmed
- Preparing
- Out For Delivery
- Delivered
- Cancelled

Payment Status

- Pending
- Paid
- Failed

---

# 8. Reviews

Purpose:
Store customer reviews.

Fields

- _id
- userId
- foodId
- rating
- comment
- createdAt

Relationship

User (1)

↓

Many Reviews

Food (1)

↓

Many Reviews

---

# Database Relationship

Users
│
├──────────────┬──────────────┬──────────────┐
│              │              │              │
▼              ▼              ▼              ▼
Addresses     Cart         Orders       Reviews
                  │            ▲
                  ▼            │
                Foods──────────┘
                  ▲
                  │
             Categories
                  ▲
                  │
             Restaurants