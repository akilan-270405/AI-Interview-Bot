# Email Setup Guide

## Gmail App Password Configuration

To enable email sending in your AI Interview Bot, follow these steps:

### 1. Enable 2-Factor Authentication
- Go to your Google Account settings
- Navigate to Security → 2-Step Verification
- Enable 2-Step Verification if not already enabled

### 2. Generate App Password
- In Google Account settings, go to Security → App passwords
- Select "Mail" and "Other (Custom name)"
- Enter "AI Interview Bot" as the app name
- Copy the generated 16-character password

### 3. Environment Variables
Add these to your `server/.env` file:

```env
# Email Configuration (Gmail App Password)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-16-character-app-password
MAIL_FROM=AI Interview Bot <no-reply@yourdomain.com>
```

### 4. Email Features

**Admin Only:**
- When admin creates staff → sends credentials via email
- When admin creates students → sends welcome email with login details

**Staff:**
- Staff can add students but NO email is sent
- Staff can assign interviews but NO email notifications

### 5. Email Templates

The system sends:
- **Staff credentials**: Email + 6-character password + login link
- **Student welcome**: Email + 6-character password + login link

### 6. Troubleshooting

If emails fail:
- Check Gmail App Password is correct
- Verify 2FA is enabled
- Check firewall/antivirus blocking SMTP
- Emails will still be saved to database even if sending fails

### 7. Testing

Test email configuration:
```bash
curl http://localhost:5001/api/health
```

Check server logs for email send attempts and any errors.




