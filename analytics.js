// Analytics and Tracking System for LA Sports
// Comprehensive analytics, user behavior tracking, and business intelligence

class AnalyticsEngine {
    constructor() {
        this.events = [];
        this.userProfile = {};
        this.sessionData = {};
        this.conversionFunnels = new Map();
        this.heatmaps = new Map();
        this.init();
    }

    init() {
        this.initializeSession();
        this.setupEventTracking();
        this.setupConversionTracking();
        this.setupUserBehaviorAnalysis();
        this.setupRealTimeAnalytics();
        console.log('📊 Analytics engine initialized');
    }

    // Session Management
    initializeSession() {
        const sessionId = this.generateSessionId();
        const sessionData = {
            id: sessionId,
            startTime: Date.now(),
            referrer: document.referrer,
            userAgent: navigator.userAgent,
            landingPage: window.location.pathname,
            device: this.getDeviceInfo(),
            location: this.getUserLocation()
        };

        this.sessionData = sessionData;
        localStorage.setItem('laSportsSession', JSON.stringify(sessionData));
        this.trackEvent('session_start', sessionData);
    }

    generateSessionId() {
        return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    getDeviceInfo() {
        return {
            type: this.getDeviceType(),
            browser: this.getBrowser(),
            os: this.getOS(),
            screenResolution: `${screen.width}x${screen.height}`,
            viewportSize: `${window.innerWidth}x${window.innerHeight}`,
            touchEnabled: 'ontouchstart' in window,
            connectionType: navigator.connection ? navigator.connection.effectiveType : 'unknown'
        };
    }

    getDeviceType() {
        const width = window.innerWidth;
        if (width < 768) return 'mobile';
        if (width < 1024) return 'tablet';
        return 'desktop';
    }

    getBrowser() {
        const userAgent = navigator.userAgent;
        if (userAgent.indexOf('Chrome') > -1) return 'Chrome';
        if (userAgent.indexOf('Safari') > -1) return 'Safari';
        if (userAgent.indexOf('Firefox') > -1) return 'Firefox';
        if (userAgent.indexOf('Edge') > -1) return 'Edge';
        return 'Unknown';
    }

    getOS() {
        const userAgent = navigator.userAgent;
        if (userAgent.indexOf('Windows') > -1) return 'Windows';
        if (userAgent.indexOf('Mac') > -1) return 'macOS';
        if (userAgent.indexOf('Linux') > -1) return 'Linux';
        if (userAgent.indexOf('Android') > -1) return 'Android';
        if (userAgent.indexOf('iOS') > -1) return 'iOS';
        return 'Unknown';
    }

    getUserLocation() {
        return {
            country: 'IN', // Default to India
            city: 'Bangalore', // Default to Bangalore
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
        };
    }

    // Event Tracking
    setupEventTracking() {
        this.trackPageViews();
        this.trackUserInteractions();
        this.trackFormEvents();
        this.trackBookingEvents();
        this.trackPerformanceEvents();
    }

    trackPageViews() {
        const trackPageView = (path = window.location.pathname) => {
            const pageView = {
                path,
                title: document.title,
                timestamp: Date.now(),
                sessionId: this.sessionData.id,
                referrer: document.referrer
            };

            this.trackEvent('page_view', pageView);
        };

        // Track initial page view
        trackPageView();

        // Track SPA navigation
        const originalPushState = history.pushState;
        history.pushState = function() {
            originalPushState.apply(this, arguments);
            trackPageView(window.location.pathname);
        };

        window.addEventListener('popstate', () => {
            trackPageView(window.location.pathname);
        });
    }

    trackUserInteractions() {
        // Track clicks
        document.addEventListener('click', (e) => {
            const target = e.target;
            const interactionData = {
                element: target.tagName.toLowerCase(),
                id: target.id || null,
                className: target.className || null,
                text: target.textContent?.trim().substring(0, 100) || null,
                href: target.href || null,
                x: e.clientX,
                y: e.clientY,
                timestamp: Date.now()
            };

            this.trackEvent('click', interactionData);
            this.recordHeatmap(e.clientX, e.clientY);
        });

        // Track scrolls
        let maxScrollDepth = 0;
        window.addEventListener('scroll', () => {
            const scrollPercent = Math.round((window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100);
            if (scrollPercent > maxScrollDepth) {
                maxScrollDepth = scrollPercent;
                this.trackEvent('scroll', { depth: scrollPercent });
            }
        });

        // Track time on page
        setInterval(() => {
            const timeOnPage = Date.now() - this.sessionData.startTime;
            this.trackEvent('time_on_page', { duration: timeOnPage });
        }, 30000); // Every 30 seconds
    }

    trackFormEvents() {
        document.addEventListener('submit', (e) => {
            const form = e.target;
            const formData = {
                formId: form.id || null,
                formClass: form.className || null,
                fields: this.getFormData(form),
                timestamp: Date.now()
            };

            this.trackEvent('form_submit', formData);
        });

        // Track form field interactions
        document.addEventListener('focusin', (e) => {
            if (e.target.matches('input, textarea, select')) {
                this.trackEvent('form_field_focus', {
                    fieldName: e.target.name || e.target.id,
                    fieldType: e.target.type
                });
            }
        });
    }

    getFormData(form) {
        const fields = {};
        const formData = new FormData(form);

        for (let [key, value] of formData.entries()) {
            // Mask sensitive data
            if (key.toLowerCase().includes('password') || key.toLowerCase().includes('credit')) {
                fields[key] = '***masked***';
            } else {
                fields[key] = value;
            }
        }

        return fields;
    }

    trackBookingEvents() {
        // Track booking funnel events
        this.trackFunnelEvent('booking_view', '#booking');
        this.trackFunnelEvent('booking_start', '#step-1');
        this.trackFunnelEvent('booking_date_select', '#date-scroll');
        this.trackFunnelEvent('booking_time_select', '#time-grid');
        this.trackFunnelEvent('booking_details', '#step-2');
        this.trackFunnelEvent('booking_confirm', '#step-3');
        this.trackFunnelEvent('booking_complete', '.booking-success');
    }

    trackFunnelEvent(eventType, selector) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.trackEvent('funnel_step', {
                        funnel: 'booking',
                        step: eventType,
                        timestamp: Date.now()
                    });
                    observer.disconnect();
                }
            });
        });

        const element = document.querySelector(selector);
        if (element) {
            observer.observe(element);
        }
    }

    trackPerformanceEvents() {
        // Track performance metrics
        window.addEventListener('load', () => {
            const timing = performance.timing;
            this.trackEvent('performance', {
                pageLoad: timing.loadEventEnd - timing.navigationStart,
                domReady: timing.domContentLoadedEventEnd - timing.navigationStart,
                firstPaint: this.getFirstPaint(),
                resources: this.getResourceMetrics()
            });
        });
    }

    getFirstPaint() {
        const paintEntries = performance.getEntriesByType('paint');
        const firstPaint = paintEntries.find(entry => entry.name === 'first-paint');
        return firstPaint ? firstPaint.startTime : 0;
    }

    getResourceMetrics() {
        const resources = performance.getEntriesByType('resource');
        return {
            count: resources.length,
            totalSize: resources.reduce((sum, r) => sum + (r.transferSize || 0), 0),
            totalLoadTime: Math.max(...resources.map(r => r.responseEnd - r.startTime))
        };
    }

    // Conversion Tracking
    setupConversionTracking() {
        this.setupBookingConversion();
        this.setupEmailConversion();
        this.setupRevenueTracking();
    }

    setupBookingConversion() {
        // Track successful bookings
        window.addEventListener('booking_completed', (e) => {
            const bookingData = e.detail;
            this.trackConversion('booking', {
                bookingId: bookingData.id,
                revenue: bookingData.price,
                customerEmail: bookingData.email,
                timestamp: Date.now()
            });
        });
    }

    setupEmailConversion() {
        // Track email opens and clicks
        window.addEventListener('email_sent', (e) => {
            this.trackConversion('email', {
                type: e.detail.type,
                recipient: e.detail.recipient,
                timestamp: Date.now()
            });
        });
    }

    setupRevenueTracking() {
        // Track revenue events
        window.addEventListener('revenue_event', (e) => {
            this.trackRevenue(e.detail);
        });
    }

    // User Behavior Analysis
    setupUserBehaviorAnalysis() {
        this.setupMouseTracking();
        this.setupAttentionTracking();
        this.setupRageClickTracking();
    }

    setupMouseTracking() {
        let mousePath = [];
        let lastMouseTime = Date.now();

        document.addEventListener('mousemove', (e) => {
            const now = Date.now();
            if (now - lastMouseTime > 100) { // Sample every 100ms
                mousePath.push({
                    x: e.clientX,
                    y: e.clientY,
                    timestamp: now
                });

                // Keep only last 1000 points
                if (mousePath.length > 1000) {
                    mousePath = mousePath.slice(-1000);
                }

                lastMouseTime = now;
            }
        });

        // Save mouse path periodically
        setInterval(() => {
            if (mousePath.length > 0) {
                this.trackEvent('mouse_path', { path: mousePath });
                mousePath = [];
            }
        }, 5000);
    }

    setupAttentionTracking() {
        let attentionTime = 0;
        let isActive = true;
        let lastActivity = Date.now();

        const updateActivity = () => {
            const now = Date.now();
            if (isActive) {
                attentionTime += now - lastActivity;
            }
            lastActivity = now;
        };

        // Track user activity
        ['mousemove', 'click', 'keypress', 'scroll', 'touchstart'].forEach(event => {
            document.addEventListener(event, () => {
                isActive = true;
                updateActivity();
            });
        });

        // Track inactivity
        let inactivityTimer;
        const resetInactivityTimer = () => {
            clearTimeout(inactivityTimer);
            isActive = true;
            inactivityTimer = setTimeout(() => {
                isActive = false;
                this.trackEvent('inactivity_start', { duration: attentionTime });
            }, 30000); // 30 seconds
        };

        resetInactivityTimer();
        setInterval(updateActivity, 1000);
    }

    setupRageClickTracking() {
        let clickData = new Map();

        document.addEventListener('click', (e) => {
            const key = `${e.clientX}_${e.clientY}`;
            const now = Date.now();
            const existing = clickData.get(key) || [];

            existing.push(now);

            // Check for rage clicks (5+ clicks in 2 seconds)
            const recentClicks = existing.filter(time => now - time < 2000);
            if (recentClicks.length >= 5) {
                this.trackEvent('rage_click', {
                    x: e.clientX,
                    y: e.clientY,
                    clickCount: recentClicks.length,
                    element: e.target.tagName
                });
            }

            clickData.set(key, recentClicks);
        });
    }

    // Real-time Analytics
    setupRealTimeAnalytics() {
        this.setupRealTimeMetrics();
        this.setupAlertSystem();
    }

    setupRealTimeMetrics() {
        setInterval(() => {
            const metrics = {
                activeUsers: this.getActiveUserCount(),
                conversionRate: this.getConversionRate(),
                bounceRate: this.getBounceRate(),
                averageSessionTime: this.getAverageSessionTime(),
                revenue: this.getTodayRevenue()
            };

            this.updateRealTimeDashboard(metrics);
        }, 30000); // Every 30 seconds
    }

    setupAlertSystem() {
        this.checkForAnomalies();
        setInterval(() => {
            this.checkForAnomalies();
        }, 60000); // Every minute
    }

    checkForAnomalies() {
        const metrics = {
            errorRate: this.getErrorRate(),
            conversionRate: this.getConversionRate(),
            bounceRate: this.getBounceRate()
        };

        // Alert on high error rate
        if (metrics.errorRate > 0.1) {
            this.triggerAlert('high_error_rate', { rate: metrics.errorRate });
        }

        // Alert on low conversion rate
        if (metrics.conversionRate < 0.02) {
            this.triggerAlert('low_conversion_rate', { rate: metrics.conversionRate });
        }

        // Alert on high bounce rate
        if (metrics.bounceRate > 0.7) {
            this.triggerAlert('high_bounce_rate', { rate: metrics.bounceRate });
        }
    }

    triggerAlert(type, data) {
        this.trackEvent('alert', { type, data, timestamp: Date.now() });
        console.warn(`🚨 Analytics Alert: ${type}`, data);
    }

    // Utility Methods
    trackEvent(eventType, data = {}) {
        const event = {
            type: eventType,
            data,
            timestamp: Date.now(),
            sessionId: this.sessionData.id,
            url: window.location.href,
            userAgent: navigator.userAgent
        };

        this.events.push(event);
        this.persistEvent(event);
        this.processEvent(event);
    }

    trackConversion(type, data) {
        const conversion = {
            type,
            data,
            timestamp: Date.now(),
            sessionId: this.sessionData.id,
            value: data.revenue || 0
        };

        this.trackEvent('conversion', conversion);
        this.updateConversionFunnels(conversion);
    }

    trackRevenue(data) {
        const revenueEvent = {
            amount: data.amount,
            currency: data.currency || 'INR',
            source: data.source,
            bookingId: data.bookingId,
            timestamp: Date.now()
        };

        this.trackEvent('revenue', revenueEvent);
        this.updateRevenueMetrics(revenueEvent);
    }

    recordHeatmap(x, y) {
        const key = `${Math.floor(x / 50)}_${Math.floor(y / 50)}`; // 50px grid
        const current = this.heatmaps.get(key) || 0;
        this.heatmaps.set(key, current + 1);

        // Persist heatmap data
        if (this.heatmaps.size % 100 === 0) {
            this.persistHeatmap();
        }
    }

    persistEvent(event) {
        const events = JSON.parse(localStorage.getItem('laSportsEvents')) || [];
        events.push(event);

        // Keep only last 5000 events
        if (events.length > 5000) {
            events.splice(0, events.length - 5000);
        }

        localStorage.setItem('laSportsEvents', JSON.stringify(events));
    }

    persistHeatmap() {
        const heatmapData = Object.fromEntries(this.heatmaps);
        localStorage.setItem('laSportsHeatmap', JSON.stringify(heatmapData));
    }

    processEvent(event) {
        // Process event for real-time updates
        switch (event.type) {
            case 'conversion':
                this.updateRealTimeConversions(event);
                break;
            case 'revenue':
                this.updateRealTimeRevenue(event);
                break;
            case 'page_view':
                this.updateRealTimePageViews(event);
                break;
        }
    }

    // Analytics API Methods
    getAnalyticsReport(dateRange = 7) {
        const endDate = new Date();
        const startDate = new Date(endDate.getTime() - (dateRange * 24 * 60 * 60 * 1000));

        return {
            overview: this.getOverviewMetrics(startDate, endDate),
            userBehavior: this.getUserBehaviorMetrics(startDate, endDate),
            conversions: this.getConversionMetrics(startDate, endDate),
            revenue: this.getRevenueMetrics(startDate, endDate),
            performance: this.getPerformanceMetrics(startDate, endDate)
        };
    }

    getOverviewMetrics(startDate, endDate) {
        const events = this.getEventsInRange(startDate, endDate);
        const pageViews = events.filter(e => e.type === 'page_view').length;
        const sessions = this.getUniqueSessions(events);
        const conversions = events.filter(e => e.type === 'conversion').length;

        return {
            pageViews,
            sessions,
            conversions,
            conversionRate: sessions > 0 ? conversions / sessions : 0,
            bounceRate: this.calculateBounceRate(events)
        };
    }

    getUserBehaviorMetrics(startDate, endDate) {
        const events = this.getEventsInRange(startDate, endDate);
        const scrollEvents = events.filter(e => e.type === 'scroll');
        const timeEvents = events.filter(e => e.type === 'time_on_page');

        return {
            averageScrollDepth: this.calculateAverageScrollDepth(scrollEvents),
            averageTimeOnPage: this.calculateAverageTimeOnPage(timeEvents),
            topPages: this.getTopPages(events),
            deviceBreakdown: this.getDeviceBreakdown(events)
        };
    }

    getConversionMetrics(startDate, endDate) {
        const events = this.getEventsInRange(startDate, endDate);
        const conversions = events.filter(e => e.type === 'conversion');

        return {
            totalConversions: conversions.length,
            conversionRate: this.calculateConversionRate(events),
            conversionFunnels: this.getConversionFunnels(conversions),
            topConversionSources: this.getTopConversionSources(conversions)
        };
    }

    getRevenueMetrics(startDate, endDate) {
        const events = this.getEventsInRange(startDate, endDate);
        const revenueEvents = events.filter(e => e.type === 'revenue');

        return {
            totalRevenue: revenueEvents.reduce((sum, e) => sum + (e.data.amount || 0), 0),
            averageOrderValue: this.calculateAOV(revenueEvents),
            revenueBySource: this.getRevenueBySource(revenueEvents),
            revenueTrend: this.getRevenueTrend(revenueEvents)
        };
    }

    getPerformanceMetrics(startDate, endDate) {
        const events = this.getEventsInRange(startDate, endDate);
        const performanceEvents = events.filter(e => e.type === 'performance');

        return {
            averagePageLoadTime: this.calculateAveragePageLoad(performanceEvents),
            bounceRate: this.calculateBounceRate(events),
            errorRate: this.calculateErrorRate(events)
        };
    }

    // Helper Methods
    getEventsInRange(startDate, endDate) {
        const events = JSON.parse(localStorage.getItem('laSportsEvents')) || [];
        return events.filter(e => {
            const eventDate = new Date(e.timestamp);
            return eventDate >= startDate && eventDate <= endDate;
        });
    }

    getUniqueSessions(events) {
        const sessionIds = new Set(events.map(e => e.sessionId));
        return sessionIds.size;
    }

    calculateBounceRate(events) {
        // Simple bounce rate calculation
        const sessions = new Set(events.map(e => e.sessionId));
        const singlePageSessions = 0; // This needs more sophisticated tracking

        return sessions.size > 0 ? singlePageSessions / sessions.size : 0;
    }

    calculateAverageScrollDepth(scrollEvents) {
        if (scrollEvents.length === 0) return 0;
        const totalDepth = scrollEvents.reduce((sum, e) => sum + (e.data.depth || 0), 0);
        return totalDepth / scrollEvents.length;
    }

    calculateAverageTimeOnPage(timeEvents) {
        if (timeEvents.length === 0) return 0;
        const totalTime = timeEvents.reduce((sum, e) => sum + (e.data.duration || 0), 0);
        return totalTime / timeEvents.length;
    }

    calculateConversionRate(events) {
        const sessions = this.getUniqueSessions(events);
        const conversions = events.filter(e => e.type === 'conversion').length;
        return sessions > 0 ? conversions / sessions : 0;
    }

    calculateAOV(revenueEvents) {
        if (revenueEvents.length === 0) return 0;
        const totalRevenue = revenueEvents.reduce((sum, e) => sum + (e.data.amount || 0), 0);
        return totalRevenue / revenueEvents.length;
    }

    // Real-time Updates
    updateRealTimeDashboard(metrics) {
        if (window.realTimeDashboard) {
            window.realTimeDashboard.update(metrics);
        }
    }

    updateRealTimeConversions(event) {
        // Update real-time conversion metrics
    }

    updateRealTimeRevenue(event) {
        // Update real-time revenue metrics
    }

    updateRealTimePageViews(event) {
        // Update real-time page view metrics
    }

    // Public API
    getCustomReport(filters = {}) {
        // Generate custom reports based on filters
        return this.generateCustomReport(filters);
    }

    exportData(format = 'json') {
        const data = {
            events: this.events,
            sessionData: this.sessionData,
            heatmaps: Object.fromEntries(this.heatmaps),
            exportDate: new Date().toISOString()
        };

        if (format === 'csv') {
            return this.convertToCSV(data);
        }

        return JSON.stringify(data, null, 2);
    }

    convertToCSV(data) {
        // Convert analytics data to CSV format
        const headers = ['timestamp', 'type', 'sessionId', 'data'];
        const rows = data.events.map(event => [
            event.timestamp,
            event.type,
            event.sessionId,
            JSON.stringify(event.data)
        ]);

        return [headers, ...rows].map(row => row.join(',')).join('\n');
    }
}

// Initialize analytics engine
const analyticsEngine = new AnalyticsEngine();

// Export for use in other scripts
window.analyticsEngine = analyticsEngine;

// Global event tracking function
window.trackEvent = (type, data) => {
    analyticsEngine.trackEvent(type, data);
};

window.trackConversion = (type, data) => {
    analyticsEngine.trackConversion(type, data);
};

window.trackRevenue = (data) => {
    analyticsEngine.trackRevenue(data);
};