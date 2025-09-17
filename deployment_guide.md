# 🚀 LA Sports - Netlify Deployment Guide

## 📁 New Deployment Folder: `deployment/`

This folder contains the complete, updated LA Sports booking system ready for Netlify deployment.

## 🎯 Quick Deployment Steps

### 1. Upload to Netlify
1. Go to [netlify.com](https://netlify.com)
2. Sign up/Login to your account
3. Click "New site from Git" or "Deploy manually"
4. If deploying manually:
   - Drag and drop the entire `deployment` folder
   - Or zip the folder and upload

### 2. Configure Site Settings
1. **Site Name**: Choose a custom subdomain (e.g., `la-sports-booking`)
2. **Custom Domain**: Add your domain if you have one
3. **HTTPS**: Automatically enabled by Netlify

## 📁 File Structure
```
deployment/
├── index.html              # Main website
├── admin.html              # Admin login
├── admin-dashboard.html    # Admin dashboard
├── script.js               # Main JavaScript (UPDATED)
├── admin-script.js         # Admin JavaScript
├── styles.css              # Main CSS (UPDATED)
├── admin-styles.css        # Admin CSS
├── email-service-real.js   # EmailJS integration
├── email-service-simple.js # Fallback email service
├── IMG_1083.JPG           # About section image
├── IMG_1084.MOV           # Hero background video
├── IMG_1077.JPG           # Gallery image
├── *.jpeg                 # Gallery images
├── fifa.png               # FIFA logo
├── decathlon.png          # Decathlon logo
├── favicon.svg            # Website favicon
├── netlify.toml           # Netlify configuration
├── _redirects             # URL redirects
├── docs/                  # Documentation
├── README.md              # Project documentation
└── PRODUCTION_CHECKLIST.md # Production checklist
```

## 🔧 Configuration Files

### netlify.toml
- **Publish Directory**: Current directory (`.`)
- **Redirects**: Admin access and SPA routing
- **Headers**: Security and caching headers
- **Cache Control**: Optimized for static assets

### _redirects
- `/admin` → `/admin.html` (Admin login)
- `/*` → `/index.html` (SPA routing)

## 🌐 Access URLs

### Main Website
- **URL**: `https://your-site-name.netlify.app`
- **Admin Access**: `https://your-site-name.netlify.app/admin`

### Admin Credentials
- **User 1**: `andrew` / `andrew123`
- **User 2**: `jerome` / `jerome123`

## 📧 Email Configuration

### Current EmailJS Settings
- **Service ID**: `service_zzgacvj`
- **Admin Template ID**: `template_ckkp7j8`
- **Public Key**: `xzQUH9X0rFFcSg-5A`

### For Production
1. Create a production EmailJS account
2. Update template IDs in `email-service-real.js`
3. Test email delivery

## 🔒 Security Features

### Admin Access
- **Hidden Link**: Footer "2025 LA Sports" text
- **Session Management**: No auto-logout
- **Client-side Auth**: Username/password validation

### Data Storage
- **localStorage**: Client-side data persistence
- **No Server**: All data stored in browser
- **Backup**: Consider regular data exports

## 📱 Mobile Responsiveness
- ✅ **Mobile Navigation**: Hamburger menu
- ✅ **Touch Friendly**: Proper touch targets
- ✅ **Responsive Grid**: 4 columns desktop, 2 mobile
- ✅ **Smooth Scrolling**: Horizontal date scroll

## 🎯 Key Features

### Booking System
- ✅ **Date Selection**: 14-day horizontal scroll
- ✅ **Time Selection**: 4-column grid
- ✅ **Form Validation**: Required fields
- ✅ **Email Notifications**: Admin confirmations
- ✅ **Auto-focus**: Booking section centering (FIXED)

### Admin Dashboard
- ✅ **Statistics**: Booking counts and revenue
- ✅ **Booking Management**: View all bookings
- ✅ **Availability Control**: Block/unblock slots
- ✅ **Calendar Integration**: Full calendar view

## 🚨 Important Notes

### Data Persistence
- **localStorage**: Data persists in user's browser
- **No Server**: No database or server-side storage
- **Backup**: Consider implementing server-side storage for production

### Email Delivery
- **EmailJS**: Third-party email service
- **Fallback**: Booking succeeds even if email fails
- **Testing**: Verify email delivery after deployment

### Performance
- **Static Assets**: All files optimized for CDN
- **Caching**: 1-year cache for static assets
- **Compression**: Automatic by Netlify

## 🔄 Post-Deployment Checklist

- [ ] **Test Main Website**: Verify all pages load
- [ ] **Test Booking System**: Make a test booking
- [ ] **Test Admin Login**: Verify admin access works
- [ ] **Test Email Delivery**: Check admin notifications
- [ ] **Test Mobile**: Verify mobile responsiveness
- [ ] **Test Calendar**: Verify date/time selection
- [ ] **Test Gallery**: Verify image carousel
- [ ] **Test Video**: Verify background video loads

## 📞 Support

If you encounter any issues:
1. Check browser console for errors
2. Verify all files are uploaded
3. Check Netlify deployment logs
4. Test locally first with `python3 -m http.server 8000`

## 🎉 Success!

Your LA Sports booking system is now live on Netlify! 🚀

## 🔧 Latest Updates Included

### Fixed Issues:
- ✅ **No auto-scrolling** to booking section on page load
- ✅ **Video background** loads faster with fallback image
- ✅ **Better error handling** for video loading
- ✅ **Click-to-play** functionality for video
- ✅ **Complete booking system** with all features working

### New Features:
- ✅ **Horizontal date selector** with 14-day scroll
- ✅ **4-column time grid** (2 on mobile)
- ✅ **Email notifications** via EmailJS
- ✅ **Admin dashboard** with full functionality
- ✅ **Mobile responsive** design 