# 💰 Finance Data Processing & Access Control Backend

## 🚀 Overview

This project is a backend system for a finance dashboard that manages users, financial records, and role-based access control.

It demonstrates backend engineering concepts such as:

* API design
* Data modeling
* Authentication & authorization
* Business logic implementation
* Data aggregation for analytics

The system supports **financial record management**, **role-based permissions**, and **dashboard analytics** such as summaries and trends.

---

## 🛠️ Tech Stack

* Node.js
* Express.js
* MongoDB (Mongoose)
* JWT Authentication
* Bcrypt (Password Hashing)

---

## ⚙️ Core Features

### 👤 User & Role Management

* Create and manage users

* Role-based access system:

  * **Viewer** → Read-only access
  * **Analyst** → Access to insights & analytics
  * **Admin** → Full control

* Update user roles and active status

* Access control enforced via middleware

---

### 🔐 Authentication & Authorization

* JWT-based authentication (stateless)
* Secure password hashing using bcrypt
* Protected routes using authentication middleware
* Role-based authorization using custom middleware

---

### 💰 Financial Records Management

* Admin can:

  * Create records
  * Update records
  * Soft delete records

* All users can:

  * View records (based on role)

#### Record Fields

* Amount
* Type (Income / Expense)
* Category
* Date
* Notes

#### Filtering Support

* By type
* By category
* By date range

---

### 📊 Dashboard & Analytics APIs

* **Summary**

  * Total income
  * Total expense
  * Net balance

* **Category-wise summary**

  * Aggregated totals per category

* **Recent activity**

  * Latest transactions (with pagination support)

* **Monthly trends**

  * Income, expense, and net balance grouped by month

* **Weekly trends**

  * Income, expense, and net balance grouped by ISO week

> Implemented using **MongoDB Aggregation Pipeline** for efficient data processing.

---

## 🔑 API Endpoints

### 🔐 Auth Routes

* POST /api/auth/register
* POST /api/auth/login
* GET /api/auth/me

---

### 👤 User Routes (Admin Only)

* POST /api/users
* GET /api/users
* PATCH /api/users/:id

---

### 💰 Record Routes

* POST /api/records
* GET /api/records
* GET /api/records/:id
* PUT /api/records/:id
* DELETE /api/records/:id

---

### 📊 Dashboard Routes

* GET /api/dashboard/summary
* GET /api/dashboard/category
* GET /api/dashboard/recent
* GET /api/dashboard/monthly-trends
* GET /api/dashboard/weekly-trends

---

## 🔐 Access Control Logic

| Role    | Permissions                               |
| ------- | ----------------------------------------- |
| Viewer  | View summary dashboard & records          |
| Analyst | View records + analytics & trends         |
| Admin   | Full access (users + records + analytics) |

---

## 📬 Postman Collection

A complete Postman collection is included in this repository.

👉 Click below to download and import into Postman:

[Download Postman Collection](https://github.com/debesh993/finance-backend-assignment/blob/main/finance-backend.postman_collection.json)

### How to use:

1. Open Postman
2. Click Import
3. Upload the JSON file
4. Run APIs directly

---

## 📊 Sample API Response

### Summary API

```json
{
  "success": true,
  "data": {
    "totalIncome": 30000,
    "totalExpense": 0,
    "netBalance": 30000
  }
}
```

### Get Records API

```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "_id": "RECORD_ID",
      "amount": 30000,
      "type": "income",
      "category": "Freelance"
    }
  ]
}
```

---

## 🧠 Key Design Decisions

* Clean architecture:

  * Routes → Controllers → Models → Middleware
* JWT authentication for stateless sessions
* Centralized role-based authorization middleware
* Secure password handling with hashing
* Soft delete strategy (`isDeleted`) to preserve data
* Aggregation pipelines for analytics instead of raw queries

---

## ⚠️ Assumptions

* Only Admin can modify records and users
* Analysts cannot modify financial data
* Viewers have read-only access
* Soft delete is used instead of permanent deletion
* Authentication is token-based

---

## ⚖️ Trade-offs

* MongoDB was chosen for flexible schema design and fast development
* JWT authentication was used for a simple stateless authentication flow
* Record modification restricted to Admin for clarity
* Soft delete used to preserve financial history

---

## ▶️ Setup Instructions

### 1. Clone repository

```bash
git clone <your-repo-link>
cd project
```

### 2. Install dependencies

```bash
npm install
```

### 3. Create `.env` file

```env
PORT=5000
MONGO_URI=your_mongodb_connection
JWT_SECRET_KEY=your_secret_key
```

### 4. Run server

```bash
npm run dev
```

---

## 🧪 Testing

Use Postman:

1. Register user → get token
2. Login → get token

Use token in headers:

Authorization: Bearer <token>

Base URL:
http://localhost:5000

---

## 📌 Note

* Some APIs are restricted based on user roles
* Admin access is required for full testing

---

## 🌟 Future Improvements

* Advanced filtering & search
* Refresh token implementation
* Rate limiting
* Unit & integration testing
* API documentation (Swagger)

---

## 📌 Conclusion

This project demonstrates a well-structured backend system focusing on:

* clean architecture
* secure authentication
* role-based access control
* efficient financial data processing

The goal was to build a clear, maintainable, and logically designed backend system.
