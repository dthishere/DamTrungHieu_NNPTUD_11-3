# User & Role Management API

## Project Structure

```
├── models/
│   ├── Role.js          # Role schema with soft delete
│   └── User.js          # User schema with soft delete
├── routes/
│   ├── roleRoutes.js    # Role CRUD & special endpoints
│   └── userRoutes.js    # User CRUD & enable/disable endpoints
├── server.js            # Express server setup
├── .env                 # Environment variables
└── package.json         # Project dependencies
```

## Installation & Setup

1. Install dependencies:
```bash
npm install
```

2. Make sure MongoDB is running locally (or update MONGODB_URI in .env)

3. Start the server:
```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

## API Endpoints

### ROLE ENDPOINTS

#### Create Role
```
POST /api/roles
Content-Type: application/json

{
  "name": "Admin",
  "description": "Administrator role"
}
```

#### Get All Roles
```
GET /api/roles
```

#### Get Role by ID
```
GET /api/roles/:id
```

#### Update Role
```
PUT /api/roles/:id
Content-Type: application/json

{
  "name": "Super Admin",
  "description": "New description"
}
```

#### Delete Role (Soft Delete)
```
DELETE /api/roles/:id
```

#### Get All Users with Specific Role
```
GET /api/roles/:id/users
```

---

### USER ENDPOINTS

#### Create User
```
POST /api/users
Content-Type: application/json

{
  "username": "john_doe",
  "password": "securePassword123",
  "email": "john@example.com",
  "fullName": "John Doe",
  "avatarUrl": "https://example.com/avatar.jpg",
  "role": "roleObjectId"
}
```

#### Get All Users
```
GET /api/users
```

#### Get User by ID
```
GET /api/users/:id
```

#### Update User
```
PUT /api/users/:id
Content-Type: application/json

{
  "fullName": "Updated Name",
  "avatarUrl": "https://example.com/new-avatar.jpg",
  "loginCount": 5
}
```

#### Delete User (Soft Delete)
```
DELETE /api/users/:id
```

#### Enable User (Set status to true)
```
POST /api/users/enable
Content-Type: application/json

{
  "email": "john@example.com",
  "username": "john_doe"
}
```

#### Disable User (Set status to false)
```
POST /api/users/disable
Content-Type: application/json

{
  "email": "john@example.com",
  "username": "john_doe"
}
```

---

## Schema Details

### Role Schema
```javascript
{
  name: String (unique, required),
  description: String (default: ""),
  isDeleted: Boolean (default: false),
  createdAt: Date,
  updatedAt: Date
}
```

### User Schema
```javascript
{
  username: String (unique, required),
  password: String (required, hashed with bcryptjs),
  email: String (unique, required, validated),
  fullName: String (default: ""),
  avatarUrl: String (default: "https://i.sstatic.net/l60Hf.png"),
  status: Boolean (default: false),
  role: ObjectId (ref to Role, required),
  loginCount: Number (default: 0, min: 0),
  isDeleted: Boolean (default: false),
  createdAt: Date,
  updatedAt: Date
}
```

## Features

✅ **CRUD Operations**: Full Create, Read (all & by ID), Update, Delete (soft delete) for both User and Role  
✅ **Soft Delete**: Data is marked as deleted but not removed from database  
✅ **User Enable/Disable**: Toggle user status via email and username  
✅ **Get Users by Role**: Retrieve all users assigned to a specific role  
✅ **Password Hashing**: Passwords are automatically hashed using bcryptjs  
✅ **Validation**: Email format validation, unique field checks, required field validation  
✅ **Relationships**: Users reference Roles with populated data  
✅ **Timestamps**: Automatic createdAt and updatedAt fields  

## Example Usage (with curl)

### Create a Role
```bash
curl -X POST http://localhost:5000/api/roles \
  -H "Content-Type: application/json" \
  -d '{
    "name": "User",
    "description": "Regular user role"
  }'
```

### Create a User
```bash
curl -X POST http://localhost:5000/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john_doe",
    "password": "securePassword123",
    "email": "john@example.com",
    "fullName": "John Doe",
    "role": "INSERT_ROLE_ID_HERE"
  }'
```

### Enable User
```bash
curl -X POST http://localhost:5000/api/users/enable \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "username": "john_doe"
  }'
```

### Get All Users with Specific Role
```bash
curl http://localhost:5000/api/roles/INSERT_ROLE_ID_HERE/users
```

---

## Notes

- All deleted records are marked with `isDeleted: true` for data recovery
- User passwords are automatically hashed before saving
- Email validation is performed on creation and update
- Role must exist before assigning to a user
- Default avatar URL: `https://i.sstatic.net/l60Hf.png`
