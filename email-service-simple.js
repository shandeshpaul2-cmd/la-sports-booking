// Simple Email Service for LA Sports Booking System
// This version opens the user's email client with pre-filled emails

// Check if already declared to prevent duplicate declarations
if (typeof SimpleEmailService === 'undefined') {
class SimpleEmailService {
    constructor() {
        this.emailQueue = [];
        this.isProcessing = false;
    }

    // Send email to admin team
    async sendAdminNotification(bookingData) {
        try {
            const subject = `New Booking - LA Sports - ${bookingData.date.toDateString()}`;
            const body = this.createAdminEmailBody(bookingData);
            
            // Create mailto link
            const mailtoLink = `mailto:lasportshennur@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
            
            // Open email client
            window.open(mailtoLink);
            
            console.log('📧 Admin notification email opened in email client');
            this.showEmailNotification('Admin notification email opened in your email client', 'success');
            
            return { success: true, method: 'mailto' };
        } catch (error) {
            console.error('❌ Error opening admin notification email:', error);
            this.showEmailNotification('Failed to open admin notification email', 'error');
            throw error;
        }
    }

    // Send confirmation email to customer
    async sendCustomerConfirmation(bookingData) {
        try {
            const subject = `Booking Confirmed - LA Sports - ${bookingData.date.toDateString()}`;
            const body = this.createCustomerEmailBody(bookingData);
            
            // Create mailto link
            const mailtoLink = `mailto:${bookingData.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
            
            // Open email client
            window.open(mailtoLink);
            
            console.log('📧 Customer confirmation email opened in email client');
            this.showEmailNotification('Customer confirmation email opened in your email client', 'success');
            
            return { success: true, method: 'mailto' };
        } catch (error) {
            console.error('❌ Error opening customer confirmation email:', error);
            this.showEmailNotification('Failed to open customer confirmation email', 'error');
            throw error;
        }
    }

    // Create admin notification email body
    createAdminEmailBody(bookingData) {
        return `
New Booking Received

📅 Booking Details:
Date: ${bookingData.date.toDateString()}
Time: ${bookingData.time}
Court: ${bookingData.court}-a-side
Duration: ${bookingData.duration} minutes

👤 Customer Information:
Name: ${bookingData.name}
Email: ${bookingData.email}
Phone: ${bookingData.phone}

💰 Payment Details:
Total Amount: ₹${(bookingData.price * (bookingData.duration / 60)).toLocaleString()}
Booking ID: ${bookingData.id || 'N/A'}

⏰ Timestamp: ${new Date().toLocaleString()}

---
This booking was submitted through the LA Sports website.
Please confirm the booking and prepare the facility accordingly.
        `;
    }

    // Create customer confirmation email body
    createCustomerEmailBody(bookingData) {
        return `
Dear ${bookingData.name},

Your booking has been successfully confirmed!

🎉 Booking Confirmation

📅 Booking Details:
Date: ${bookingData.date.toDateString()}
Time: ${bookingData.time}
Court: ${bookingData.court}-a-side
Duration: ${bookingData.duration} minutes
Total Amount: ₹${(bookingData.price * (bookingData.duration / 60)).toLocaleString()}

🆔 Booking ID: ${bookingData.id || 'N/A'}

📍 Location: LA Sports Football Turf
📞 Contact: +91 1234567890
📧 Email: lasportshennur@gmail.com

📋 Important Information:
• Please arrive 10 minutes before your scheduled time
• Bring your own sports equipment (shoes, shin guards, etc.)
• Payment to be made at the venue before the game
• Cancellation policy: 24 hours notice required for refunds
• Weather policy: Games proceed in light rain, heavy rain may cause rescheduling

🏟️ Facility Features:
• FIFA-approved artificial turf
• Professional lighting for evening games
• Changing rooms and shower facilities
• Secure parking space
• Water dispenser available
• First aid kit on site

🎯 What to Bring:
• Sports shoes with studs or turf shoes
• Comfortable sports clothing
• Water bottle
• Towel (optional)
• Any personal sports equipment

📞 Need to Make Changes?
If you need to modify or cancel your booking, please contact us at least 24 hours in advance:
Phone: +91 1234567890
Email: lasportshennur@gmail.com

Thank you for choosing LA Sports!
We look forward to seeing you on the field.

Best regards,
LA Sports Team

---
LA Sports Football Turf
📍 Hennur, Bangalore
📞 +91 1234567890
📧 lasportshennur@gmail.com
🌐 www.lasports.com

This is an automated confirmation email. Please do not reply to this email.
For any queries, please contact us directly.
        `;
    }

    // Show email notification
    showEmailNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'error' ? '#ff4444' : type === 'success' ? '#00ff88' : '#007bff'};
            color: ${type === 'error' ? 'white' : 'black'};
            padding: 15px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 10001;
            font-weight: 500;
            max-width: 300px;
            animation: slideIn 0.3s ease;
        `;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        // Remove notification after 5 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 5000);
    }

    // Get sent emails (for compatibility)
    getSentEmails() {
        return [];
    }

    // Clear sent emails (for compatibility)
    clearSentEmails() {
        // No emails to clear in this simple version
    }
}

// Create global email service instance
window.simpleEmailService = new SimpleEmailService();

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SimpleEmailService;
}
} 