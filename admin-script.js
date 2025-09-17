// Admin Dashboard JavaScript

// Global variables
let currentDate = new Date();
let availabilityData = {};
let bookingsData = [];

// Helper function for consistent date key generation
function getDateKey(date) {
    return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
}

// Expose admin API for main site
window.adminAPI = {
    saveBooking: function(bookingData) {
        try {
            // Get existing bookings
            const existingBookings = JSON.parse(localStorage.getItem('laSportsBookings')) || [];
            
            // Add new booking if it doesn't already exist
            const existingBooking = existingBookings.find(b => b.id === bookingData.id);
            if (!existingBooking) {
                existingBookings.push(bookingData);
                localStorage.setItem('laSportsBookings', JSON.stringify(existingBookings));
            }
            
            // Refresh bookings display if admin panel is open
            if (document.getElementById('bookings-list')) {
                loadBookings();
            }
            
            return true;
        } catch (error) {
            console.error('Error saving booking to admin:', error);
            return false;
        }
    },
    
    getSettings: function() {
        return JSON.parse(localStorage.getItem('laSportsSettings')) || {
            weekdayPrice: 1000,
            weekendPrice: 1500,
            morningStart: '06:00',
            morningEnd: '12:30',
            eveningStart: '16:00',
            eveningEnd: '20:00',
            advanceBooking: 7,
            slotDuration: 60
        };
    },
    
    isSlotBlocked: function(date, time) {
        try {
            const availability = JSON.parse(localStorage.getItem('laSportsAvailability')) || {};
            const dateKey = getDateKey(date);
            
            if (!availability[dateKey] || !Array.isArray(availability[dateKey])) {
                return false;
            }
            
            const isBlocked = availability[dateKey].includes(time);
            console.log(`🔍 Admin API check - Date: ${dateKey}, Time: ${time}, Blocked: ${isBlocked}`);
            return isBlocked;
        } catch (error) {
            console.error('Error checking if slot is blocked:', error);
            return false;
        }
    }
};

// Calendar variables
let currentMonth = new Date();
let selectedDates = new Set();

// Initialize admin dashboard
document.addEventListener('DOMContentLoaded', function() {
    initAdminDashboard();
});

function initAdminDashboard() {
    console.log('🚀 Initializing Admin Dashboard...');
    
    // Initialize tabs
    initTabs();
    
    // Initialize calendar
    initCalendar();
    
    // Load initial data
    loadStats();
    loadDateAvailability();
    loadBookings();
    loadSettings();
    loadEmails();
    
    console.log('✅ Admin Dashboard initialized');
}

// Tab Management
function initTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabPanels = document.querySelectorAll('.tab-panel');
    
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.getAttribute('data-tab');
            
            // Remove active class from all tabs and panels
            tabBtns.forEach(b => b.classList.remove('active'));
            tabPanels.forEach(p => p.classList.remove('active'));
            
            // Add active class to clicked tab and corresponding panel
            btn.classList.add('active');
            const targetPanel = document.getElementById(`${targetTab}-panel`);
            if (targetPanel) {
                targetPanel.classList.add('active');
            }
        });
    });
}

// Stats Management
function loadStats() {
    const stats = JSON.parse(localStorage.getItem('laSportsStats')) || {};
    
    const totalBookingsElement = document.getElementById('total-bookings');
    const todayBookingsElement = document.getElementById('today-bookings');
    const blockedSlotsElement = document.getElementById('blocked-slots');
    const revenueElement = document.getElementById('revenue');
    
    if (totalBookingsElement) totalBookingsElement.textContent = stats.totalBookings || 0;
    if (todayBookingsElement) todayBookingsElement.textContent = stats.todayBookings || 0;
    if (blockedSlotsElement) blockedSlotsElement.textContent = stats.blockedSlots || 0;
    if (revenueElement) revenueElement.textContent = `₹${(stats.totalRevenue || 0).toLocaleString()}`;
}

// Availability Management - COMPLETELY REBUILT
function loadDateAvailability() {
    console.log('📅 Loading date availability...');
    
    // Load availability data from localStorage
    availabilityData = JSON.parse(localStorage.getItem('laSportsAvailability')) || {};
    console.log('📊 Loaded availability data:', availabilityData);
    
    // Auto-select today's date if no date is selected
    if (selectedDates.size === 0) {
        const today = new Date();
        const todayKey = getDateKey(today);
        selectedDates.add(todayKey);
        console.log('🎯 Auto-selected today\'s date:', todayKey);
    }
    
    // Generate time slots for the selected date
    const selectedDate = Array.from(selectedDates)[0];
    generateTimeSlotsForDate(selectedDate);
    
    // Update blocked slots count
    updateBlockedSlotsCount();
}

function generateTimeSlotsForDate(dateKey) {
    console.log(`⏰ Generating time slots for date: ${dateKey}`);
    
    const timeSlotsContainer = document.getElementById('admin-time-slots');
    if (!timeSlotsContainer) {
        console.error('❌ Time slots container not found');
        return;
    }
    
    const slots = [];
    
    // Generate morning slots (6 AM to 12 PM)
    for (let hour = 6; hour <= 12; hour++) {
        const time = `${hour.toString().padStart(2, '0')}:00`;
        slots.push(time);
    }
    
    // Generate evening slots (4 PM to 8 PM)
    for (let hour = 16; hour <= 20; hour++) {
        const time = `${hour.toString().padStart(2, '0')}:00`;
        slots.push(time);
    }
    
    console.log(`📋 Generated ${slots.length} time slots:`, slots);
    
    // Create HTML for time slots
    let slotsHTML = '';
    slots.forEach(time => {
        const isBlocked = availabilityData[dateKey] && Array.isArray(availabilityData[dateKey]) && availabilityData[dateKey].includes(time);
        const slotClass = isBlocked ? 'blocked' : 'available';
        const statusText = isBlocked ? 'BLOCKED' : 'AVAILABLE';
        
        slotsHTML += `
            <div class="time-slot-admin ${slotClass}" onclick="toggleSlot('${dateKey}', '${time}')" data-time="${time}">
                <div class="time">${time}</div>
                <div class="status">${statusText}</div>
            </div>
        `;
    });
    
    timeSlotsContainer.innerHTML = slotsHTML;
    console.log(`✅ Generated ${slots.length} time slot elements`);
}

function toggleSlot(dateKey, time) {
    console.log(`🔄 Toggling slot - Date: ${dateKey}, Time: ${time}`);
    
    // Initialize date array if it doesn't exist
    if (!availabilityData[dateKey] || !Array.isArray(availabilityData[dateKey])) {
        availabilityData[dateKey] = [];
    }
    
    const slotIndex = availabilityData[dateKey].indexOf(time);
    
    if (slotIndex > -1) {
        // Unblock slot
        availabilityData[dateKey].splice(slotIndex, 1);
        console.log(`✅ Unblocked slot: ${time}`);
    } else {
        // Block slot
        availabilityData[dateKey].push(time);
        console.log(`🚫 Blocked slot: ${time}`);
    }
    
    // Update display
    generateTimeSlotsForDate(dateKey);
    
    // Update stats
    updateBlockedSlotsCount();
    
    // Save and notify
    saveAvailability();
    notifyAvailabilityChange();
}

function blockAllSlots() {
    console.log('🚫 Block All Slots triggered');
    
    if (selectedDates.size === 0) {
        console.log('❌ No dates selected for blocking');
        showNotification('Please select a date first', 'error');
        return;
    }
    
    // Block all slots for all selected dates
    selectedDates.forEach(dateKey => {
        console.log(`🚫 Blocking all slots for date: ${dateKey}`);
        
        // Initialize date array if it doesn't exist
        if (!availabilityData[dateKey] || !Array.isArray(availabilityData[dateKey])) {
            availabilityData[dateKey] = [];
        }
        
        // Get all time slots from the DOM
        const timeSlotElements = document.querySelectorAll('.time-slot-admin');
        timeSlotElements.forEach(element => {
            const time = element.querySelector('.time').textContent;
            if (!availabilityData[dateKey].includes(time)) {
                availabilityData[dateKey].push(time);
                console.log(`🚫 Added ${time} to blocked slots`);
            }
        });
    });
    
    // Refresh display for current selected date
    if (selectedDates.size > 0) {
        const currentDate = Array.from(selectedDates)[0];
        generateTimeSlotsForDate(currentDate);
    }
    
    updateBlockedSlotsCount();
    
    // Save and notify
    saveAvailability();
    notifyAvailabilityChange();
    
    console.log('✅ Block All completed');
    showNotification('All slots blocked successfully!', 'success');
}

function unblockAllSlots() {
    console.log('✅ Unblock All Slots triggered');
    
    if (selectedDates.size === 0) {
        console.log('❌ No dates selected for unblocking');
        showNotification('Please select a date first', 'error');
        return;
    }
    
    // Unblock all slots for all selected dates
    selectedDates.forEach(dateKey => {
        console.log(`✅ Unblocking all slots for date: ${dateKey}`);
        availabilityData[dateKey] = [];
    });
    
    // Refresh display for current selected date
    if (selectedDates.size > 0) {
        const currentDate = Array.from(selectedDates)[0];
        generateTimeSlotsForDate(currentDate);
    }
    
    updateBlockedSlotsCount();
    
    // Save and notify
    saveAvailability();
    notifyAvailabilityChange();
    
    console.log('✅ Unblock All completed');
    showNotification('All slots unblocked successfully!', 'success');
}

function saveAvailability() {
    console.log('💾 Saving availability data...');
    console.log('📊 Availability data to save:', availabilityData);
    
    try {
        localStorage.setItem('laSportsAvailability', JSON.stringify(availabilityData));
        
        // Trigger availability change event for homepage sync
        localStorage.setItem('laSportsAvailabilityTrigger', Date.now().toString());
        
        // Dispatch custom event for immediate sync
        window.dispatchEvent(new CustomEvent('adminAvailabilityChanged', {
            detail: { availability: availabilityData }
        }));
        
        console.log('✅ Availability data saved successfully');
        
        // Show success notification
        showNotification('Availability settings saved successfully!', 'success');
        
        // Update stats
        updateBlockedSlotsCount();
        
        // Notify main site about availability changes
        notifyAvailabilityChange();
        
    } catch (error) {
        console.error('❌ Error saving availability:', error);
        showNotification('Error saving availability settings', 'error');
    }
}

function updateBlockedSlotsCount() {
    let totalBlocked = 0;
    Object.values(availabilityData).forEach(slots => {
        if (Array.isArray(slots)) {
            totalBlocked += slots.length;
        }
    });
    
    console.log(`📊 Total blocked slots: ${totalBlocked}`);
    
    const blockedSlotsElement = document.getElementById('blocked-slots');
    if (blockedSlotsElement) {
        blockedSlotsElement.textContent = totalBlocked;
    }
    
    // Update localStorage stats
    const stats = JSON.parse(localStorage.getItem('laSportsStats')) || {};
    stats.blockedSlots = totalBlocked;
    localStorage.setItem('laSportsStats', JSON.stringify(stats));
}

// Bookings Management
function loadBookings() {
    // Load bookings from localStorage
    bookingsData = JSON.parse(localStorage.getItem('laSportsBookings')) || [];
    
    displayBookings(bookingsData);
}

function displayBookings(bookings) {
    const bookingsList = document.getElementById('bookings-list');
    
    if (!bookings || bookings.length === 0) {
        bookingsList.innerHTML = '<p style="text-align: center; color: #64748b; padding: 2rem;">No bookings found.</p>';
        return;
    }
    
    // Sort bookings by date (newest first)
    bookings.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    let bookingsHTML = '';
    bookings.forEach(booking => {
        const bookingDate = new Date(booking.date);
        const formattedDate = bookingDate.toLocaleDateString('en-US', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
        
        bookingsHTML += `
            <div class="booking-item">
                <div class="booking-header">
                    <span class="booking-id">#${booking.id}</span>
                    <span class="booking-date">${formattedDate}</span>
                </div>
                <div class="booking-details">
                    <p><strong>Time:</strong> ${booking.time}</p>
                    <p><strong>Name:</strong> ${booking.name}</p>
                    <p><strong>Email:</strong> ${booking.email}</p>
                    <p><strong>Phone:</strong> ${booking.phone}</p>
                    <p><strong>Price:</strong> ₹${booking.price.toLocaleString()}</p>
                </div>
            </div>
        `;
    });
    
    bookingsList.innerHTML = bookingsHTML;
}

function refreshBookings() {
    loadBookings();
}

// Settings Management
function loadSettings() {
    const settings = JSON.parse(localStorage.getItem('laSportsSettings')) || {
        weekdayPrice: 1000,
        weekendPrice: 1500,
        morningStart: '06:00',
        morningEnd: '12:30',
        eveningStart: '16:00',
        eveningEnd: '20:00',
        advanceBooking: 7,
        slotDuration: 60
    };
    
    // Populate form fields
    document.getElementById('weekday-price').value = settings.weekdayPrice;
    document.getElementById('weekend-price').value = settings.weekendPrice;
    document.getElementById('morning-start').value = settings.morningStart;
    document.getElementById('morning-end').value = settings.morningEnd;
    document.getElementById('evening-start').value = settings.eveningStart;
    document.getElementById('evening-end').value = settings.eveningEnd;
    document.getElementById('advance-booking').value = settings.advanceBooking;
    document.getElementById('slot-duration').value = settings.slotDuration;
}

function saveSettings() {
    const settings = {
        weekdayPrice: parseInt(document.getElementById('weekday-price').value),
        weekendPrice: parseInt(document.getElementById('weekend-price').value),
        morningStart: document.getElementById('morning-start').value,
        morningEnd: document.getElementById('morning-end').value,
        eveningStart: document.getElementById('evening-start').value,
        eveningEnd: document.getElementById('evening-end').value,
        advanceBooking: parseInt(document.getElementById('advance-booking').value),
        slotDuration: parseInt(document.getElementById('slot-duration').value)
    };
    
    localStorage.setItem('laSportsSettings', JSON.stringify(settings));
    showNotification('Settings saved successfully!', 'success');
}

function resetSettings() {
    if (confirm('Are you sure you want to reset all settings to default?')) {
        localStorage.removeItem('laSportsSettings');
        loadSettings();
        showNotification('Settings reset to default!', 'info');
    }
}

function formatDateForInput(date) {
    return date.toISOString().split('T')[0];
}

// Notification System
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 12px 20px;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        z-index: 1000;
        animation: slideIn 0.3s ease-out;
    `;
    
    // Set background color based on type
    switch (type) {
        case 'success':
            notification.style.backgroundColor = '#10b981';
            break;
        case 'error':
            notification.style.backgroundColor = '#ef4444';
            break;
        case 'warning':
            notification.style.backgroundColor = '#f59e0b';
            break;
        default:
            notification.style.backgroundColor = '#3b82f6';
    }
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-in';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// Email Management
function loadEmails() {
    const emails = JSON.parse(localStorage.getItem('laSportsEmails')) || [];
    displayEmails(emails);
}

function displayEmails(emails) {
    const emailsList = document.getElementById('emails-list');
    
    if (!emails || emails.length === 0) {
        emailsList.innerHTML = '<p style="text-align: center; color: #64748b; padding: 2rem;">No emails found.</p>';
        return;
    }
    
    // Sort emails by date (newest first)
    emails.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    let emailsHTML = '';
    emails.forEach(email => {
        const emailDate = new Date(email.timestamp);
        const formattedDate = emailDate.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        emailsHTML += `
            <div class="email-item">
                <div class="email-header">
                    <span class="email-from">${email.from}</span>
                    <span class="email-date">${formattedDate}</span>
                </div>
                <div class="email-subject">${email.subject}</div>
                <div class="email-body">${email.body}</div>
            </div>
        `;
    });
    
    emailsList.innerHTML = emailsHTML;
}

function refreshEmails() {
    loadEmails();
}

function clearEmailHistory() {
    if (confirm('Are you sure you want to clear all email history?')) {
        localStorage.removeItem('laSportsEmails');
        loadEmails();
        showNotification('Email history cleared!', 'info');
    }
}

// Calendar Management
function initCalendar() {
    renderCalendar();
    updateMonthDisplay();
}

function renderCalendar() {
    const calendarDays = document.getElementById('calendar-days');
    if (!calendarDays) return;

    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    let calendarHTML = '';
    
    for (let i = 0; i < 42; i++) {
        const currentDate = new Date(startDate);
        currentDate.setDate(startDate.getDate() + i);
        
        const isCurrentMonth = currentDate.getMonth() === month;
        const isToday = currentDate.toDateString() === new Date().toDateString();
        const dateString = currentDate.toISOString().split('T')[0];
        const isSelected = selectedDates.has(dateString);
        const hasBookings = checkDateHasBookings(currentDate);
        
        let dayClass = 'calendar-day';
        if (!isCurrentMonth) dayClass += ' disabled';
        if (isToday) dayClass += ' today';
        if (isSelected) dayClass += ' selected';
        if (hasBookings) dayClass += ' has-bookings';
        
        calendarHTML += `
            <div class="${dayClass}" onclick="toggleDateSelection('${dateString}')" data-date="${dateString}">
                ${currentDate.getDate()}
            </div>
        `;
    }
    
    calendarDays.innerHTML = calendarHTML;
}

function toggleDateSelection(dateString) {
    console.log(`📅 Toggle date selection: ${dateString}`);
    
    if (selectedDates.has(dateString)) {
        selectedDates.delete(dateString);
        console.log(`❌ Removed date: ${dateString}`);
    } else {
        // Clear all previous selections and select only this date
        selectedDates.clear();
        selectedDates.add(dateString);
        console.log(`✅ Selected date: ${dateString}`);
    }
    
    renderCalendar();
    
    // Load time slots for the selected date
    if (selectedDates.size > 0) {
        const selectedDate = Array.from(selectedDates)[0];
        generateTimeSlotsForDate(selectedDate);
        console.log(`⏰ Generated time slots for selected date: ${selectedDate}`);
    }
}

function selectAllDays() {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const lastDay = new Date(year, month + 1, 0);
    
    for (let day = 1; day <= lastDay.getDate(); day++) {
        const date = new Date(year, month, day);
        const dateString = date.toISOString().split('T')[0];
        selectedDates.add(dateString);
    }
    renderCalendar();
}

function clearSelection() {
    selectedDates.clear();
    renderCalendar();
}

function previousMonth() {
    currentMonth.setMonth(currentMonth.getMonth() - 1);
    renderCalendar();
    updateMonthDisplay();
}

function nextMonth() {
    currentMonth.setMonth(currentMonth.getMonth() + 1);
    renderCalendar();
    updateMonthDisplay();
}

function updateMonthDisplay() {
    const monthDisplay = document.getElementById('current-month');
    if (monthDisplay) {
        const options = { year: 'numeric', month: 'long' };
        monthDisplay.textContent = currentMonth.toLocaleDateString('en-US', options);
    }
}

function checkDateHasBookings(date) {
    const dateString = date.toISOString().split('T')[0];
    return bookingsData.some(booking => booking.date === dateString);
}

// Cross-tab communication for availability changes
function notifyAvailabilityChange() {
    console.log('📡 Notifying availability change...');
    
    try {
        // Set a trigger in localStorage
        localStorage.setItem('laSportsAvailabilityTrigger', Date.now().toString());
        
        // Dispatch custom event
        window.dispatchEvent(new CustomEvent('adminAvailabilityChanged', {
            detail: { 
                availability: availabilityData,
                timestamp: Date.now()
            }
        }));
        
        console.log('✅ Availability change notification sent');
    } catch (error) {
        console.error('❌ Error notifying availability change:', error);
    }
}

// Listen for storage events from other tabs
window.addEventListener('storage', function(e) {
    if (e.key === 'laSportsAvailabilityTrigger') {
        console.log('📡 Received availability change from another tab');
        // Reload availability data
        loadDateAvailability();
    }
});

// Listen for custom events
window.addEventListener('adminAvailabilityChanged', function(e) {
    console.log('📡 Received admin availability changed event');
    // Reload availability data
    loadDateAvailability();
});