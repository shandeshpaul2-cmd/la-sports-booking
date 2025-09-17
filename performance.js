// Performance Optimization System for LA Sports
// Performance monitoring, caching, and optimization utilities

class PerformanceOptimizer {
    constructor() {
        this.cache = new Map();
        this.performanceMetrics = new Map();
        this.imageCache = new Map();
        this.init();
    }

    init() {
        this.setupPerformanceMonitoring();
        this.setupImageOptimization();
        this.setupCaching();
        this.setupLazyLoading();
        console.log('🚀 Performance optimizer initialized');
    }

    // Performance Monitoring
    setupPerformanceMonitoring() {
        // Track page load metrics
        window.addEventListener('load', () => {
            const timing = performance.timing;
            const metrics = {
                pageLoad: timing.loadEventEnd - timing.navigationStart,
                domReady: timing.domContentLoadedEventEnd - timing.navigationStart,
                firstPaint: this.getFirstPaint(),
                resourceLoad: this.getResourceLoadMetrics()
            };

            this.recordMetrics('pageLoad', metrics);
            this.analyzePerformance(metrics);
        });

        // Track user interactions
        this.setupInteractionTracking();
    }

    getFirstPaint() {
        const paintEntries = performance.getEntriesByType('paint');
        const firstPaint = paintEntries.find(entry => entry.name === 'first-paint');
        return firstPaint ? firstPaint.startTime : 0;
    }

    getResourceLoadMetrics() {
        const resources = performance.getEntriesByType('resource');
        return {
            totalResources: resources.length,
            totalSize: resources.reduce((sum, resource) => sum + (resource.transferSize || 0), 0),
            loadTime: Math.max(...resources.map(r => r.responseEnd - r.startTime))
        };
    }

    recordMetrics(name, metrics) {
        const timestamp = Date.now();
        const existing = this.performanceMetrics.get(name) || [];
        existing.push({ ...metrics, timestamp });
        this.performanceMetrics.set(name, existing);

        // Keep only last 1000 entries
        if (existing.length > 1000) {
            this.performanceMetrics.set(name, existing.slice(-1000));
        }

        this.saveMetricsToStorage();
    }

    analyzePerformance(metrics) {
        const recommendations = [];

        if (metrics.pageLoad > 3000) {
            recommendations.push({
                type: 'warning',
                message: `Page load time is ${metrics.pageLoad}ms (target: <3s)`,
                solution: 'Optimize images and enable compression'
            });
        }

        if (metrics.totalSize > 2000000) {
            recommendations.push({
                type: 'warning',
                message: `Total page size is ${(metrics.totalSize / 1024 / 1024).toFixed(2)}MB`,
                solution: 'Compress images and use lazy loading'
            });
        }

        if (recommendations.length > 0) {
            console.log('⚠️ Performance recommendations:', recommendations);
            this.showPerformanceNotifications(recommendations);
        }
    }

    // Image Optimization
    setupImageOptimization() {
        this.optimizeImagesOnLoad();
        this.setupImageLazyLoading();
    }

    optimizeImagesOnLoad() {
        const images = document.querySelectorAll('img[data-src]');
        images.forEach(img => {
            this.optimizeImage(img);
        });
    }

    optimizeImage(img) {
        const src = img.dataset.src || img.src;

        // Create optimized version
        const optimizedSrc = this.getOptimizedImageUrl(src);

        // Load optimized version
        const optimizedImg = new Image();
        optimizedImg.onload = () => {
            img.src = optimizedSrc;
            img.classList.add('loaded');
        };
        optimizedImg.src = optimizedSrc;
    }

    getOptimizedImageUrl(originalSrc) {
        // Add optimization parameters (this would typically use a CDN)
        const url = new URL(originalSrc, window.location.origin);
        url.searchParams.set('width', '800');
        url.searchParams.set('quality', '80');
        url.searchParams.set('format', 'webp');
        return url.toString();
    }

    setupImageLazyLoading() {
        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    this.optimizeImage(img);
                    imageObserver.unobserve(img);
                }
            });
        });

        document.querySelectorAll('img[data-src]').forEach(img => {
            imageObserver.observe(img);
        });
    }

    // Caching System
    setupCaching() {
        this.setupAPICaching();
        this.setupDataCaching();
        this.setupCacheExpiry();
    }

    setupAPICaching() {
        // Cache API responses
        const originalFetch = window.fetch;
        window.fetch = async (...args) => {
            const cacheKey = JSON.stringify(args);
            const cached = this.cache.get(cacheKey);

            if (cached && !this.isCacheExpired(cached)) {
                console.log('🎯 Cache hit:', cacheKey);
                return Promise.resolve(cached.data.clone());
            }

            const response = await originalFetch(...args);

            // Cache successful responses
            if (response.ok) {
                const clonedResponse = response.clone();
                this.cache.set(cacheKey, {
                    data: clonedResponse,
                    timestamp: Date.now(),
                    ttl: 5 * 60 * 1000 // 5 minutes
                });
            }

            return response;
        };
    }

    setupDataCaching() {
        // Cache booking data and user preferences
        this.cacheBookingData();
        this.cacheUserPreferences();
    }

    cacheBookingData() {
        const bookings = JSON.parse(localStorage.getItem('laSportsBookings')) || [];
        this.cache.set('bookings', {
            data: bookings,
            timestamp: Date.now(),
            ttl: 10 * 60 * 1000 // 10 minutes
        });
    }

    cacheUserPreferences() {
        const preferences = {
            theme: localStorage.getItem('theme') || 'light',
            language: localStorage.getItem('language') || 'en',
            lastBookingDate: localStorage.getItem('lastBookingDate')
        };

        this.cache.set('userPreferences', {
            data: preferences,
            timestamp: Date.now(),
            ttl: 30 * 60 * 1000 // 30 minutes
        });
    }

    setupCacheExpiry() {
        setInterval(() => {
            this.cleanExpiredCache();
        }, 60 * 1000); // Clean every minute
    }

    cleanExpiredCache() {
        const now = Date.now();
        for (const [key, value] of this.cache.entries()) {
            if (now - value.timestamp > value.ttl) {
                this.cache.delete(key);
            }
        }
    }

    isCacheExpired(cacheEntry) {
        return Date.now() - cacheEntry.timestamp > cacheEntry.ttl;
    }

    // Lazy Loading
    setupLazyLoading() {
        this.setupScriptLazyLoading();
        this.setupComponentLazyLoading();
    }

    setupScriptLazyLoading() {
        // Lazy load non-critical scripts
        const scripts = document.querySelectorAll('script[data-lazy]');
        const scriptObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.loadScript(entry.target);
                    scriptObserver.unobserve(entry.target);
                }
            });
        });

        scripts.forEach(script => {
            scriptObserver.observe(script);
        });
    }

    loadScript(script) {
        const src = script.dataset.src || script.src;
        const newScript = document.createElement('script');
        newScript.src = src;
        newScript.onload = () => {
            script.remove();
        };
        document.head.appendChild(newScript);
    }

    setupComponentLazyLoading() {
        // Lazy load heavy components
        this.lazyLoadEmailServices();
        this.lazyLoadAnalytics();
    }

    lazyLoadEmailServices() {
        // Load email services only when needed
        const loadEmailServices = () => {
            if (!window.emailServicesLoaded) {
                const emailScript = document.createElement('script');
                emailScript.src = 'email-service-real.js';
                emailScript.onload = () => {
                    window.emailServicesLoaded = true;
                };
                document.head.appendChild(emailScript);
            }
        };

        // Load when user reaches booking section
        const bookingSection = document.querySelector('#booking');
        if (bookingSection) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        loadEmailServices();
                        observer.disconnect();
                    }
                });
            });
            observer.observe(bookingSection);
        }
    }

    lazyLoadAnalytics() {
        // Load analytics only after page is fully loaded
        setTimeout(() => {
            this.loadAnalytics();
        }, 2000);
    }

    loadAnalytics() {
        // Load analytics scripts
        console.log('📊 Loading analytics...');
        // This would load Google Analytics, Hotjar, etc.
    }

    // Interaction Tracking
    setupInteractionTracking() {
        this.trackClicks();
        this.trackFormSubmissions();
        this.trackScrollDepth();
    }

    trackClicks() {
        document.addEventListener('click', (e) => {
            const target = e.target.closest('button, a, [data-track]');
            if (target) {
                this.trackEvent('click', {
                    element: target.tagName,
                    text: target.textContent,
                    id: target.id,
                    className: target.className
                });
            }
        });
    }

    trackFormSubmissions() {
        document.addEventListener('submit', (e) => {
            this.trackEvent('form_submit', {
                formId: e.target.id,
                formClass: e.target.className
            });
        });
    }

    trackScrollDepth() {
        let maxScroll = 0;
        window.addEventListener('scroll', () => {
            const scrollPercent = (window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100;
            if (scrollPercent > maxScroll) {
                maxScroll = scrollPercent;
                this.trackEvent('scroll', { depth: Math.round(scrollPercent) });
            }
        });
    }

    trackEvent(eventType, data) {
        const event = {
            type: eventType,
            data,
            timestamp: Date.now(),
            url: window.location.href
        };

        // Store for analytics
        this.storeEvent(event);

        // Send to analytics service (if available)
        this.sendToAnalytics(event);
    }

    storeEvent(event) {
        const events = JSON.parse(localStorage.getItem('laSportsEvents')) || [];
        events.push(event);

        // Keep only last 1000 events
        if (events.length > 1000) {
            events.splice(0, events.length - 1000);
        }

        localStorage.setItem('laSportsEvents', JSON.stringify(events));
    }

    sendToAnalytics(event) {
        // Send to Google Analytics, Mixpanel, etc.
        if (typeof gtag !== 'undefined') {
            gtag('event', event.type, event.data);
        }
    }

    // Performance Notifications
    showPerformanceNotifications(recommendations) {
        recommendations.forEach(rec => {
            const notification = document.createElement('div');
            notification.className = `performance-notification ${rec.type}`;
            notification.innerHTML = `
                <div class="notification-content">
                    <strong>Performance ${rec.type}:</strong>
                    <p>${rec.message}</p>
                    <small>${rec.solution}</small>
                </div>
                <button onclick="this.parentElement.remove()">×</button>
            `;

            document.body.appendChild(notification);

            setTimeout(() => {
                notification.remove();
            }, 10000);
        });
    }

    // Storage Management
    saveMetricsToStorage() {
        const metrics = Object.fromEntries(this.performanceMetrics);
        localStorage.setItem('laSportsPerformanceMetrics', JSON.stringify(metrics));
    }

    loadMetricsFromStorage() {
        const stored = localStorage.getItem('laSportsPerformanceMetrics');
        if (stored) {
            const metrics = JSON.parse(stored);
            this.performanceMetrics = new Map(Object.entries(metrics));
        }
    }

    // Public API
    getPerformanceReport() {
        const report = {
            pageLoad: this.performanceMetrics.get('pageLoad') || [],
            interactions: JSON.parse(localStorage.getItem('laSportsEvents')) || [],
            cache: {
                size: this.cache.size,
                entries: Array.from(this.cache.entries())
            }
        };

        return report;
    }

    clearCache() {
        this.cache.clear();
        localStorage.removeItem('laSportsPerformanceMetrics');
        console.log('🧹 Performance cache cleared');
    }
}

// Initialize performance optimizer
const performanceOptimizer = new PerformanceOptimizer();

// Export for use in other scripts
window.performanceOptimizer = performanceOptimizer;