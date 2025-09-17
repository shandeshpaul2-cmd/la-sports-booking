// Real Email Service for LA Sports Booking System
// This version can actually send emails using EmailJS (free service)

// Check if already declared to prevent duplicate declarations
if (typeof RealEmailService === 'undefined') {
class RealEmailService {
    constructor() {
        this.emailQueue = [];
        this.isProcessing = false;
        this.isInitialized = false;
    }

    // Initialize EmailJS (you'll need to sign up at emailjs.com)
    async initialize() {
        try {
            // Check if EmailJS is loaded
            if (typeof emailjs === 'undefined') {
                console.warn('EmailJS not loaded. Loading from CDN...');
                await this.loadEmailJS();
            }
            
            // Initialize EmailJS with your service ID
            emailjs.init("xzQUH9X0rFFcSg-5A"); // Your EmailJS user ID
            
            this.isInitialized = true;
            console.log('✅ Real email service initialized');
            return true;
        } catch (error) {
            console.error('❌ Failed to initialize email service:', error);
            return false;
        }
    }

    // Load EmailJS from CDN
    async loadEmailJS() {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://cdn.jsdelivr.net/npm/@emailjs/browser@3/dist/email.min.js';
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
    }

    // Send email to admin team
    async sendAdminNotification(bookingData) {
        try {
            if (!this.isInitialized) {
                await this.initialize();
            }

            const emailData = {
                to_email: 'lasportshennur@gmail.com',
                to_name: 'LA Sports Admin',
                from_name: 'LA Sports Booking System',
                from_email: 'noreply@lasports.com',
                subject: `New Booking - LA Sports - ${bookingData.date.toDateString()}`,
                message: this.createAdminEmailBody(bookingData),
                booking_id: bookingData.id || 'N/A',
                customer_name: bookingData.name,
                customer_email: bookingData.email,
                customer_phone: bookingData.phone,
                booking_date: bookingData.date.toDateString(),
                booking_time: bookingData.time,
                booking_court: bookingData.court,
                booking_duration: bookingData.duration,
                booking_amount: `₹${(bookingData.price * (bookingData.duration / 60)).toLocaleString()}`
            };

            // Send using EmailJS
            const result = await emailjs.send(
                'service_zzgacvj', // Your EmailJS service ID
                'template_ckkp7j8', // Your EmailJS template ID
                emailData
            );

            console.log('📧 Admin notification sent successfully:', result);
            this.showEmailNotification('Admin notification sent successfully!', 'success');
            return result;

        } catch (error) {
            console.error('❌ Error sending admin notification:', error);
            this.showEmailNotification('Failed to send admin notification', 'error');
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
}

// Send confirmation email to customer
async sendCustomerConfirmation(bookingData) {
    try {
        if (!this.isInitialized) {
            await this.initialize();
        }

        const emailData = {
            to_email: bookingData.email,
            to_name: bookingData.name,
            from_name: 'LA Sports Booking System',
            from_email: 'noreply@lasports.com',
            subject: `Booking Confirmed - LA Sports - ${bookingData.date.toDateString()}`,
            message: this.createCustomerEmailBody(bookingData),
            booking_id: bookingData.id || 'N/A',
            customer_name: bookingData.name,
            customer_email: bookingData.email,
            customer_phone: bookingData.phone,
            booking_date: bookingData.date.toDateString(),
            booking_time: bookingData.time,
            booking_court: bookingData.court,
            booking_duration: bookingData.duration,
            booking_amount: `₹${(bookingData.price * (bookingData.duration / 60)).toLocaleString()}`
        };

        // Send using EmailJS
        const result = await emailjs.send(
            'service_zzgacvj', // Your EmailJS service ID
            'template_ckkp7j8', // Your EmailJS template ID
            emailData
        );

        console.log('📧 Customer confirmation sent successfully:', result);
        this.showEmailNotification('Customer confirmation sent successfully!', 'success');
        return result;

    } catch (error) {
        console.error('❌ Error sending customer confirmation:', error);
        this.showEmailNotification('Failed to send customer confirmation', 'error');
        throw error;
    }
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

// Create global email service instance
window.realEmailService = new RealEmailService();

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = RealEmailService;
}
} 