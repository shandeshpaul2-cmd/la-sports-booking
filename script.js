// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Page loaded, initializing booking system...');
    initBookingSystem();
    console.log('✅ Booking system initialized');
});

// Helper function for consistent date key generation
function getDateKey(date) {
    return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
}

// Global booking variables
let bookingData = {
    date: null,
    time: null,
    court: '6',
    duration: 60,
    price: 1000,
    name: '',
    email: '',
    phone: ''
};

// Global navigation variables
let currentStep = 1;

// Global DOM elements
let dateScroll, timeGrid, timeSelection;

// Generate unique booking ID
function generateBookingId() {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    return `LA${timestamp}${random}`;
}

// Save booking to storage
function saveBooking(bookingData) {
    try {
        // Generate booking ID
        const bookingId = generateBookingId();
        
        // Create booking object
        const booking = {
            id: bookingId,
            ...bookingData,
            status: 'confirmed',
            createdAt: new Date().toISOString(),
            totalAmount: bookingData.price * (bookingData.duration / 60)
        };
        
        // Get existing bookings
        const existingBookings = JSON.parse(localStorage.getItem('laSportsBookings')) || [];
        
        // Add new booking
        existingBookings.push(booking);
        
        // Save back to localStorage
        localStorage.setItem('laSportsBookings', JSON.stringify(existingBookings));
        
        console.log('Booking saved successfully:', booking);
        return booking;
        
    } catch (error) {
        console.error('Error saving booking:', error);
        throw error;
    }
}

// Initialize booking system
function initBookingSystem() {
    console.log('🔧 Initializing booking system...');
    
    // Initialize DOM elements
    dateScroll = document.getElementById('date-scroll');
    timeGrid = document.getElementById('time-grid');
    timeSelection = document.getElementById('time-selection');
    
    console.log('📋 DOM elements found:', {
        dateScroll: !!dateScroll,
        timeGrid: !!timeGrid,
        timeSelection: !!timeSelection
    });
    
    // Generate date grid
    generateDateGrid();
    
    // Setup navigation
    setupNavigation();
    
    // Listen for admin availability changes
    setupAvailabilityListener();
}

// Generate date grid
function generateDateGrid() {
    console.log('🎯 generateDateGrid called');
    
    if (!dateScroll) {
        console.error('❌ Date scroll container not found');
        return;
    }
    
        dateScroll.innerHTML = '';
        const today = new Date();
        
        for (let i = 0; i < 14; i++) {
            const date = new Date(today);
            date.setDate(today.getDate() + i);
            
            const dateItem = document.createElement('div');
            dateItem.className = 'date-item';
        dateItem.setAttribute('data-date', getDateKey(date));
            
            const isToday = i === 0;
            if (isToday) {
                dateItem.classList.add('today');
            }
            
                dateItem.innerHTML = `
            <div class="date-day">${date.toLocaleDateString('en-US', { weekday: 'short' })}</div>
            <div class="date-number">${date.getDate()}</div>
            <div class="date-month">${date.toLocaleDateString('en-US', { month: 'short' })}</div>
        `;
        
                dateItem.addEventListener('click', function() {
                    console.log('📅 Date clicked:', date.toLocaleDateString());
                    selectDate(date, dateItem);
                });
            
            dateScroll.appendChild(dateItem);
        }
        
    console.log('📅 Date grid generated with', dateScroll.children.length, 'items');
}

// Select date
    function selectDate(date, element) {
        console.log('🎯 selectDate called with:', date.toLocaleDateString());
        
    // Remove selection from all dates, but keep today class
    const allDates = document.querySelectorAll('.date-item');
    allDates.forEach(d => {
        d.classList.remove('selected');
    });
    
    // Add selection to clicked date
        element.classList.add('selected');
    
    // Store selected date
        bookingData.date = date;
        
    // Generate time slots
    generateTimeSlots();
    
    // Show time selection
    if (timeSelection) {
        timeSelection.style.display = 'block';
        console.log('✅ Time selection shown');
    } else {
        console.log('❌ Time selection element not found');
    }
    
    console.log('✅ Date selected and time slots generated');
}

// Check if slot is blocked by admin
function isSlotBlockedByAdmin(date, time) {
    try {
        // Check localStorage for blocked slots
        const availability = JSON.parse(localStorage.getItem('laSportsAvailability')) || {};
        const dateKey = getDateKey(date);

        // Check if this date/time is in the blocked slots array
        if (availability[dateKey] && Array.isArray(availability[dateKey])) {
            const isBlocked = availability[dateKey].includes(time);
            if (isBlocked) {
                console.log(`⛔ Slot ${dateKey} ${time} is blocked by admin`);
            }
            return isBlocked;
        }

        return false;

    } catch (error) {
        console.error('❌ Error checking if slot is blocked:', error);
        return false;
    }
}

// Generate time slots
function generateTimeSlots() {
    if (!bookingData.date) {
        console.log('❌ No date selected for time slots');
        return;
    }

    console.log('⏰ Generating time slots for:', bookingData.date.toLocaleDateString());

    if (!timeGrid) {
        console.error('❌ Time grid container not found');
        return;
    }

    timeGrid.innerHTML = '';
    console.log('✅ Time grid cleared, ready to populate');
    
    // Generate morning slots (6 AM to 12 PM)
    for (let hour = 6; hour <= 12; hour++) {
        const time = `${hour.toString().padStart(2, '0')}:00`;
        const price = 1000; // Default price
        addTimeSlot(time, price);
    }
    
    // Generate evening slots (4 PM to 8 PM)
    for (let hour = 16; hour <= 20; hour++) {
        const time = `${hour.toString().padStart(2, '0')}:00`;
        const price = 1000; // Default price
        addTimeSlot(time, price);
    }
    
    console.log('✅ Time slots generated:', timeGrid.children.length, 'slots');
}

// Add time slot with blocking check
function addTimeSlot(time, price) {
    const timeSlot = document.createElement('div');
    
    // Check if slot is blocked by admin
    const isBlocked = isSlotBlockedByAdmin(bookingData.date, time);
    
    if (isBlocked) {
        timeSlot.className = 'time-slot blocked';
        timeSlot.innerHTML = `
            <div class="time">${time}</div>
            <div class="duration">Unavailable</div>
            <div class="price">Blocked</div>
        `;
        timeSlot.style.cursor = 'not-allowed';
        timeSlot.style.opacity = '0.6';
    } else {
        timeSlot.className = 'time-slot';
        timeSlot.innerHTML = `
            <div class="time">${time}</div>
            <div class="duration">1 Hour</div>
            <div class="price">₹${price.toLocaleString()}</div>
        `;
        
        timeSlot.addEventListener('click', function() {
            console.log('⏰ Time slot clicked:', time);
            selectTimeSlot(timeSlot, time, price);
        });
    }
    
    timeGrid.appendChild(timeSlot);
}

// Select time slot
function selectTimeSlot(element, time, price) {
    console.log('🎯 selectTimeSlot called with:', time, 'Price:', price);
    
    // Remove previous selection
    document.querySelectorAll('.time-slot.selected').forEach(slot => {
        slot.classList.remove('selected');
    });
    
    // Select new time slot
    element.classList.add('selected');
    bookingData.time = time;
    bookingData.price = price;

    // Enable continue button since step 1 is now complete
    checkStepComplete(1);
    
    console.log('✅ Time selected:', time, 'Price:', price);
}

// Check if step is complete
function checkStepComplete(step) {
    let isComplete = false;
    
    switch (step) {
        case 1:
            isComplete = bookingData.date && bookingData.time;
            break;
        case 2:
            const name = document.getElementById('booking-name').value.trim();
            const email = document.getElementById('booking-email').value.trim();
            const phone = document.getElementById('booking-phone').value.trim();
            isComplete = name && email && phone;
            break;
        case 3:
            isComplete = true; // Always complete for confirmation
            break;
    }
    
    console.log('✅ Step', step, 'complete:', isComplete);
    
    // Enable/disable next button
    const nextBtn = document.getElementById('next-btn');
    if (nextBtn) {
        nextBtn.disabled = !isComplete;
    }
    
    return isComplete;
}

// Setup navigation event listeners
function setupNavigation() {
    const nextBtn = document.getElementById('next-btn');
    const backBtn = document.getElementById('back-btn');
    const confirmBtn = document.getElementById('confirm-btn');
    
    if (nextBtn) {
        nextBtn.addEventListener('click', function() {
            console.log('⏭️ Next button clicked');
            
            if (currentStep === 1) {
                // Validate step 1
                if (checkStepComplete(1)) {
                    goToStep(2);
                }
            } else if (currentStep === 2) {
                // Validate step 2
                if (checkStepComplete(2)) {
                    // Store user details
                    bookingData.name = document.getElementById('booking-name').value.trim();
                    bookingData.email = document.getElementById('booking-email').value.trim();
                    bookingData.phone = document.getElementById('booking-phone').value.trim();
                    
                    // Update confirmation
                    updateConfirmation();
                    
                    // Go to confirmation step
                    goToStep(3);
                }
            }
        });
    }
    
    if (backBtn) {
        backBtn.addEventListener('click', function() {
            console.log('⏮️ Back button clicked');
            goToStep(currentStep - 1);
        });
    }
    
    if (confirmBtn) {
        confirmBtn.addEventListener('click', function() {
            console.log('✅ Confirm button clicked');
            processBooking();
        });
    }
    
    // Form field validation for step 2
    const nameField = document.getElementById('booking-name');
    const emailField = document.getElementById('booking-email');
    const phoneField = document.getElementById('booking-phone');
    
    [nameField, emailField, phoneField].forEach(field => {
        if (field) {
            field.addEventListener('input', function() {
                if (currentStep === 2) {
                    checkStepComplete(2);
                }
            });
        }
    });
}

// Go to step
function goToStep(step) {
    console.log('🎯 goToStep called with step:', step);

    // Update current step
    currentStep = step;

    // Hide all steps
    const bookingSteps = document.querySelectorAll('.booking-step');
    bookingSteps.forEach(stepElement => {
        stepElement.classList.remove('active');
    });
    
    // Show target step
    const targetStep = document.getElementById(`step-${step}`);
    if (targetStep) {
        targetStep.classList.add('active');
        console.log('✅ Step', step, 'activated');
    } else {
        console.error('❌ Target step not found:', step);
    }
    
    // Update navigation buttons
    updateNavigationButtons(step);
}

// Update navigation buttons
function updateNavigationButtons(step) {
    console.log('🎯 updateNavigationButtons called with step:', step);
    
    const nextBtn = document.getElementById('next-btn');
    const backBtn = document.getElementById('back-btn');
    const confirmBtn = document.getElementById('confirm-btn');
    
    // Show/hide back button
    if (backBtn) {
        backBtn.style.display = step > 1 ? 'flex' : 'none';
    }
    
    // Show/hide next button
    if (nextBtn) {
        nextBtn.style.display = step < 3 ? 'flex' : 'none';
    }
    
    // Show/hide confirm button
    if (confirmBtn) {
        confirmBtn.style.display = step === 3 ? 'flex' : 'none';
    }
    
    console.log('✅ Navigation buttons updated for step:', step);
}

// Update confirmation
function updateConfirmation() {
    console.log('🎯 updateConfirmation called');
    
    const confirmDate = document.getElementById('confirm-date');
    const confirmTime = document.getElementById('confirm-time');
    const confirmName = document.getElementById('confirm-name');
    const confirmEmail = document.getElementById('confirm-email');
    const confirmPhone = document.getElementById('confirm-phone');
    const confirmTotal = document.getElementById('confirm-total');
    
    if (confirmDate && bookingData.date) {
        confirmDate.textContent = bookingData.date.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }
    
    if (confirmTime && bookingData.time) {
        confirmTime.textContent = bookingData.time;
    }
    
    if (confirmName && bookingData.name) {
        confirmName.textContent = bookingData.name;
    }
    
    if (confirmEmail && bookingData.email) {
        confirmEmail.textContent = bookingData.email;
    }
    
    if (confirmPhone && bookingData.phone) {
        confirmPhone.textContent = bookingData.phone;
    }
    
    if (confirmTotal && bookingData.price) {
        confirmTotal.textContent = `₹${bookingData.price.toLocaleString()}`;
    }
    
    console.log('✅ Confirmation updated');
}

// Process booking
async function processBooking() {
    console.log('🎯 processBooking called');

    try {
        // Show loading state
        showBookingLoading();

        // Save booking to storage
        const savedBooking = saveBooking(bookingData);

        // Send email notifications
        await sendEmailNotifications(savedBooking);

        // Show success message
        showBookingSuccess(savedBooking);

    } catch (error) {
        console.error('❌ Error processing booking:', error);
        showNotification('There was an error processing your booking. Please try again.', 'error');
    }
}

// Send email notifications
async function sendEmailNotifications(bookingData) {
    console.log('📧 Sending email notifications...');

    try {
        // Check email service availability
        console.log('🔍 Checking email service availability:');
        console.log('  - RealEmailService:', typeof RealEmailService !== 'undefined' ? 'Available' : 'Not available');
        console.log('  - SimpleEmailService:', typeof SimpleEmailService !== 'undefined' ? 'Available' : 'Not available');

        // Try to use real email service first
        if (typeof RealEmailService !== 'undefined') {
            console.log('📧 Attempting to use Real Email Service (EmailJS)...');
            const realEmailService = new RealEmailService();
            try {
                console.log('📤 Sending admin notification via Real Email Service...');
                await realEmailService.sendAdminNotification(bookingData);

                console.log('📤 Sending customer confirmation via Real Email Service...');
                await realEmailService.sendCustomerConfirmation(bookingData);

                console.log('✅ Real email service notifications sent successfully');
                showNotification('Email notifications sent successfully via EmailJS!', 'success');
                return;
            } catch (error) {
                console.warn('⚠️ Real email service failed, falling back to simple service:', error);
                showNotification('EmailJS failed, trying alternative email method...', 'warning');
            }
        }

        // Fall back to simple email service
        if (typeof SimpleEmailService !== 'undefined') {
            console.log('📧 Using Simple Email Service (mailto)...');
            const simpleEmailService = new SimpleEmailService();

            console.log('📤 Opening admin notification email...');
            await simpleEmailService.sendAdminNotification(bookingData);

            console.log('📤 Opening customer confirmation email...');
            await simpleEmailService.sendCustomerConfirmation(bookingData);

            console.log('✅ Simple email service notifications sent successfully');
            showNotification('Email notifications opened in email client!', 'success');
        } else {
            console.warn('⚠️ No email service available');
            showNotification('No email service available - booking saved but no emails sent', 'warning');
        }

    } catch (error) {
        console.error('❌ Error sending email notifications:', error);
        showNotification('Failed to send email notifications, but booking was saved', 'error');
        // Don't throw here - we still want the booking to succeed even if emails fail
    }
}

// Show booking loading
function showBookingLoading() {
    const confirmBtn = document.getElementById('confirm-btn');
        if (confirmBtn) {
        confirmBtn.disabled = true;
        confirmBtn.innerHTML = `
            <i class="fas fa-spinner fa-spin"></i>
            Processing...
        `;
    }
}

// Show booking success
function showBookingSuccess(savedBooking) {
    // Create success message
    const successHTML = `
        <div class="booking-success">
            <div class="success-icon">
                <i class="fas fa-check-circle"></i>
            </div>
            <h3>Booking Confirmed!</h3>
            <p>Your booking has been successfully confirmed.</p>
            <div class="booking-details">
                <div class="detail-item">
                    <span class="label">Booking ID:</span>
                    <span class="value">${savedBooking.id}</span>
                </div>
                <div class="detail-item">
                    <span class="label">Date:</span>
                    <span class="value">${savedBooking.date.toLocaleDateString()}</span>
                </div>
                <div class="detail-item">
                    <span class="label">Time:</span>
                    <span class="value">${savedBooking.time}</span>
                </div>
                <div class="detail-item">
                    <span class="label">Total:</span>
                    <span class="value">₹${savedBooking.price.toLocaleString()}</span>
                </div>
            </div>
            <p class="success-note">Your booking has been saved successfully.</p>
            <div class="success-actions">
                <button class="btn-new-booking" onclick="resetBooking()">
                    <i class="fas fa-plus"></i>
                    New Booking
                </button>
                <button class="btn-back-to-home" onclick="window.location.href='/'">
                    <i class="fas fa-home"></i>
                    Back to Home
                </button>
            </div>
        </div>
    `;
    
    // Replace booking form with success message
    const bookingForm = document.querySelector('.booking-form');
    if (bookingForm) {
        bookingForm.innerHTML = successHTML;
    }
}

// Reset booking
function resetBooking() {
    // Reload the page to reset everything
    window.location.reload();
} 

// Show notification
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-message">${message}</span>
            <button class="notification-close">&times;</button>
        </div>
    `;
    
    // Add styles
    const style = document.createElement('style');
    style.textContent = `
        .notification {
            position: fixed;
            top: 20px;
            right: 20px;
            background: #00ff88;
            color: #000;
            padding: 15px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 10000;
            max-width: 300px;
            animation: slideIn 0.3s ease;
        }
        .notification.error {
            background: #ff4444;
            color: white;
        }
        .notification.warning {
            background: #ffaa00;
            color: white;
        }
        .notification-content {
            display: flex;
            align-items: center;
            justify-content: space-between;
        }
        .notification-close {
            background: none;
            border: none;
            color: inherit;
            font-size: 18px;
            cursor: pointer;
            margin-left: 10px;
        }
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOut {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
    `;
    document.head.appendChild(style);
    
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

// Setup availability listener for admin changes
function setupAvailabilityListener() {
    console.log('📡 Setting up availability listener...');
    
    // Listen for storage events (cross-tab communication)
    window.addEventListener('storage', function(e) {
        if (e.key === 'laSportsAvailabilityTrigger') {
            console.log('📡 Received availability change from admin');
            refreshTimeSlots();
        }
    });
    
    // Listen for custom events (same-tab communication)
    window.addEventListener('adminAvailabilityChanged', function(e) {
        console.log('📡 Received admin availability changed event');
        refreshTimeSlots();
    });
    
    // Poll for changes every 2 seconds as backup
    setInterval(() => {
        const availabilityTrigger = localStorage.getItem('laSportsAvailabilityTrigger');
        
        if (availabilityTrigger && availabilityTrigger !== window.lastAvailabilityTrigger) {
            console.log('📡 Polling detected availability change');
            window.lastAvailabilityTrigger = availabilityTrigger;
            refreshTimeSlots();
        }
    }, 2000);
}

// Refresh time slots when admin makes changes
function refreshTimeSlots() {
    console.log('🔄 Refreshing time slots due to admin change...');
    
    if (bookingData.date && timeGrid) {
        // Regenerate time slots for the currently selected date
        generateTimeSlots();
        console.log('✅ Time slots refreshed');
    }
} 