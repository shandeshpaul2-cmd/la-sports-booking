# LA Sports - Football Turf Booking System

A modern, responsive booking system for LA Sports football turf with admin management capabilities.

## 🚀 Features

### Customer Features
- **Easy Booking** - 3-step booking process
- **Real-time Availability** - See available time slots
- **Email Confirmations** - Automatic booking confirmations
- **Mobile Responsive** - Works on all devices

### Admin Features
- **Dashboard** - Overview of bookings, stats, and availability
- **Calendar Management** - Block/unblock dates and time slots
- **Booking Management** - View and manage all bookings
- **Settings** - Configure pricing, timings, and rules
- **Email History** - Track all sent emails

## 📁 Project Structure

```
├── index.html              # Main website
├── admin.html              # Admin login page
├── admin-dashboard.html    # Admin dashboard
├── script.js               # Main website JavaScript
├── admin-script.js         # Admin dashboard JavaScript
├── styles.css              # Main website styles
├── admin-styles.css        # Admin styles (legacy)
├── email-service-real.js   # EmailJS integration
├── email-service-simple.js # Fallback email service
├── fifa.png               # FIFA logo
├── decathlon.png          # Decathlon logo
└── docs/
    ├── ADMIN_CREDENTIALS.md
    └── ADMIN_LOGIN_SYSTEM.md
```

## 🛠️ Setup

1. **Start Server:**
   ```bash
   python3 -m http.server 8000
   ```

2. **Access Website:**
   - Main site: `http://localhost:8000`
   - Admin login: `http://localhost:8000/admin.html`

3. **Admin Access:**
   - **Secret Method:** Click "2025 LA Sports" in footer
   - **Direct Method:** Go to `/admin.html`
   - **Credentials:** `admin` / `lasports2025` or `manager` / `lasports2025`

## 🔧 Technologies

- **Frontend:** HTML5, CSS3, JavaScript (ES6+)
- **Email Service:** EmailJS
- **Storage:** LocalStorage
- **Icons:** Font Awesome
- **Fonts:** Inter, Montserrat

## 📱 Responsive Design

- **Desktop:** Full-featured interface
- **Tablet:** Optimized layout
- **Mobile:** Touch-friendly design

## 🔒 Security

- **Admin Authentication** - Username/password login
- **Session Management** - Persistent admin sessions
- **Hidden Access** - Admin link hidden in footer

## 📧 Email System

- **EmailJS Integration** - Real email sending
- **Admin Notifications** - Booking confirmations to admin
- **Template System** - Professional email templates

## 🎯 Key Features

### Booking System
- ✅ **3-Step Process** - Date/Time → Details → Confirmation
- ✅ **Availability Check** - Real-time slot availability
- ✅ **Conflict Prevention** - No double bookings
- ✅ **Auto-Email** - Instant booking confirmations

### Admin Dashboard
- ✅ **Stats Overview** - Total bookings, remaining slots, blocked slots
- ✅ **Calendar Management** - Visual date selection and blocking
- ✅ **Time Slot Control** - Block/unblock specific times
- ✅ **Settings Management** - Pricing, timings, rules
- ✅ **Booking History** - View all bookings with details

## 🚀 Quick Start

1. **Clone/Download** the project
2. **Start server:** `python3 -m http.server 8000`
3. **Open:** `http://localhost:8000`
4. **Test booking:** Complete a test booking
5. **Access admin:** Click "2025 LA Sports" in footer
6. **Login:** Use admin credentials
7. **Manage:** Use the admin dashboard

## 📞 Support

For technical support or questions about the booking system, contact the development team.

---

**LA Sports** - Premium football turf for the ultimate playing experience! ⚽
