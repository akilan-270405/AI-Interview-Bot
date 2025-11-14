# AI Interview System - Login Page

A modern, responsive login system with role-based authentication and auto-fill functionality.

## Features

### 🎯 Role Selection
- **Student**: Access interview rounds and results
- **Staff**: Monitor interviews and manage students  
- **Admin**: System administration and staff management

### 🔐 Auto-Fill Credentials
When you click a role button, the login form automatically fills with sample credentials:
- **Student**: `student01` / `student123`
- **Staff**: `staff01` / `staff123`
- **Admin**: `admin01` / `admin123`

### ✅ Validation & Security
- Credentials are validated before login
- Users must click "Sign In" button (no automatic login)
- Proper error messages for invalid credentials
- Session management with localStorage

### 🎨 Modern UI/UX
- **Responsive Design**: Works on all screen sizes
- **Hover Effects**: Interactive buttons with smooth transitions
- **Fullscreen Layout**: Beautiful gradient background
- **Clean Structure**: Separate HTML, CSS, and JavaScript files

## File Structure

```
login-standalone/
├── index.html          # Main login page
├── styles.css          # All styling and responsive design
├── script.js           # Login logic and functionality
├── student.html        # Student dashboard
├── staff.html          # Staff dashboard
├── admin.html          # Admin dashboard
└── README.md           # This documentation
```

## How to Use

1. **Open `index.html`** in your web browser
2. **Select a role** by clicking on Student, Staff, or Admin
3. **Credentials auto-fill** in the form fields
4. **Click "Sign In"** to validate and login
5. **Get redirected** to the appropriate dashboard

## Sample Credentials

| Role | Username | Password |
|------|----------|----------|
| Student | `student01` | `student123` |
| Staff | `staff01` | `staff123` |
| Admin | `admin01` | `admin123` |

## Technical Implementation

### HTML Structure
- Semantic HTML5 elements
- Accessible form labels and inputs
- Clean, organized markup with comments

### CSS Features
- **CSS Grid & Flexbox** for responsive layouts
- **CSS Custom Properties** for consistent theming
- **Smooth Transitions** and hover effects
- **Mobile-First** responsive design
- **Modern CSS** with gradients and shadows

### JavaScript Functionality
- **Role Selection Logic** with auto-fill
- **Form Validation** with error handling
- **Session Management** using localStorage
- **Dashboard Redirection** based on user role
- **Loading States** and user feedback
- **Keyboard Shortcuts** for accessibility

## Browser Compatibility

- ✅ Chrome 60+
- ✅ Firefox 55+
- ✅ Safari 12+
- ✅ Edge 79+

## Features Implemented

- [x] Three role options (Student, Staff, Admin)
- [x] Auto-fill sample credentials on role selection
- [x] Manual login button requirement (no auto-login)
- [x] Credential validation with error messages
- [x] Redirect to appropriate dashboard after login
- [x] HTML, CSS, and JavaScript separation
- [x] Attractive hover effects and responsive design
- [x] Fullscreen layout with modern UI
- [x] Clean folder structure
- [x] Comprehensive code comments

## Quick Start

1. Download all files to a folder
2. Open `index.html` in your browser
3. Click a role button to auto-fill credentials
4. Click "Sign In" to login
5. Get redirected to your dashboard!

## Customization

### Changing Credentials
Edit the `sampleCredentials` object in `script.js`:

```javascript
const sampleCredentials = {
    student: { username: 'your_student', password: 'your_password' },
    staff: { username: 'your_staff', password: 'your_password' },
    admin: { username: 'your_admin', password: 'your_password' }
};
```

### Styling Changes
Modify `styles.css` to change colors, fonts, or layout:

```css
:root {
    --primary-color: #your-color;
    --secondary-color: #your-color;
}
```

### Dashboard URLs
Update the `dashboardUrls` object in `script.js` to point to your actual dashboard pages.

## Security Notes

⚠️ **This is a demo implementation** using localStorage for session management. In a production environment, you should:

- Use secure server-side authentication
- Implement proper session tokens
- Use HTTPS for all communications
- Add CSRF protection
- Implement proper password hashing
- Add rate limiting for login attempts

## License

This project is for educational and demonstration purposes.
