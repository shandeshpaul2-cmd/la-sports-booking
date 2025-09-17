# LA Sports Admin Login Credentials

## Login Information

**URL:** `http://localhost:8000/admin.html` (Login)

### Admin Credentials

**Andrew:**
- **Username:** `andrew`
- **Password:** `andrew123`

**Jerome:**
- **Username:** `jerome`
- **Password:** `jerome123`

## Security Features

### Session Management
- **Session Duration:** No expiration (stays logged in)
- **Auto Logout:** Disabled (manual logout only)
- **Session Storage:** Secure localStorage without expiration

### Security Measures
- **Login Attempt Logging:** All login attempts are logged to console
- **Failed Attempt Handling:** Password field cleared after failed attempts
- **Session Validation:** Automatic session checking on admin pages
- **Secure Redirects:** Automatic redirect to login if not authenticated

## Access Points

### Admin Access
- **Secret Access:** Click "2025 LA Sports" in footer
- **Login URL:** `/admin.html`
- **Dashboard URL:** `/admin-dashboard.html`
- **Auto-redirect:** If session expired or not logged in

### Admin Dashboard
- **URL:** `/admin.html`
- **Access:** Requires valid session
- **Features:** Booking management, settings, email history

## How to Access

### Secret Method (Recommended)
1. **Start the server:** `python3 -m http.server 8000`
2. **Go to homepage:** `http://localhost:8000`
3. **Scroll to footer** and click on "2025 LA Sports" (bottom right)
4. **Enter credentials:**
   - Username: `andrew` or `jerome`
   - Password: `andrew123` or `jerome123`
5. **Click "Sign In"**

### Direct Method
1. **Navigate directly to:** `http://localhost:8000/admin.html` (Login)
2. **Enter credentials** and proceed as above

## Security Notes

⚠️ **Important:** These credentials are for development/testing only. In production:
- Use strong, unique passwords
- Implement server-side authentication
- Use HTTPS
- Store credentials securely
- Implement rate limiting
- Add two-factor authentication

## Session Management

### Automatic Features
- **Session Check:** Every admin page checks for valid session
- **Auto Logout:** Sessions expire after 24 hours
- **Secure Logout:** Clear session data on logout
- **Redirect Protection:** Unauthorized access redirected to login

### Manual Logout
- Click the logout button (🚪) in the admin header
- Session is immediately cleared
- Redirected to login page

### User Display
- Admin dashboard shows the logged-in user's name
- "Andrew" for andrew user
- "Jerome" for jerome user 