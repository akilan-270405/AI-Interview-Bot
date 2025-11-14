# User Management API

A Node.js Express API for managing users (admin, staff, students) with MongoDB and email notifications.

## Features

- ✅ Add users with automatic password generation
- ✅ Email credentials to new users
- ✅ Check for duplicate emails
- ✅ Password hashing with bcrypt
- ✅ MongoDB integration with Mongoose
- ✅ Role-based user management (admin/staff/student)
- ✅ Email service with Nodemailer
- ✅ Comprehensive error handling
- ✅ API documentation

## Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or cloud)
- Gmail account with App Password (for email sending)

## Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Copy environment variables:
   ```bash
   cp env.example .env
   ```

4. Configure your `.env` file:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/user-management
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=465
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=your-16-digit-app-password
   MAIL_FROM="User Management System <your-email@gmail.com>"
   CLIENT_URL=http://localhost:3000
   ```

5. Start MongoDB (if running locally)

6. Start the server:
   ```bash
   npm run dev
   ```

## API Endpoints

### Health Check
- **GET** `/api/health` - Check if API is running

### Email Test
- **GET** `/api/test-email` - Test email configuration

### Users
- **POST** `/api/users` - Add new user
- **GET** `/api/users` - Get all users
- **GET** `/api/users/:id` - Get user by ID
- **PUT** `/api/users/:id` - Update user
- **DELETE** `/api/users/:id` - Delete user
- **POST** `/api/users/:id/resend-credentials` - Resend user credentials

## Usage Examples

### Add New User
```bash
curl -X POST http://localhost:5000/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "role": "staff"
  }'
```

**Success Response:**
```json
{
  "success": true,
  "message": "User added successfully and credentials sent via email",
  "user": {
    "id": "64f8b1234567890abcdef123",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "staff",
    "createdAt": "2023-09-12T10:30:00.000Z"
  }
}
```

**Duplicate Email Response:**
```json
{
  "success": false,
  "message": "Email already exists"
}
```

### Get All Users
```bash
curl http://localhost:5000/api/users
```

### Resend Credentials
```bash
curl -X POST http://localhost:5000/api/users/64f8b1234567890abcdef123/resend-credentials
```

## Database Schema

```javascript
{
  "_id": "ObjectId",
  "name": "String (required, max 50 chars)",
  "email": "String (required, unique, lowercase)",
  "password": "String (required, min 6 chars, hashed)",
  "role": "String (required, enum: admin|staff|student)",
  "isActive": "Boolean (default: true)",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

## Email Configuration

### Gmail Setup
1. Enable 2-Factor Authentication
2. Generate App Password:
   - Go to Google Account Settings
   - Security → 2-Step Verification → App passwords
   - Generate password for "Mail"
3. Use the 16-character password in `EMAIL_PASS`

### Alternative Email Providers
- **SendGrid**: Use SMTP settings
- **Mailgun**: Use SMTP settings
- **Outlook**: Use smtp-mail.outlook.com:587

## Error Handling

The API returns consistent error responses:

```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error (development only)"
}
```

Common HTTP status codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `404` - Not Found
- `409` - Conflict (duplicate email)
- `500` - Internal Server Error

## Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Start production server
npm start
```

## Testing

Test the API endpoints using:
- Postman
- curl commands
- Thunder Client (VS Code extension)
- Any HTTP client

## License

ISC



