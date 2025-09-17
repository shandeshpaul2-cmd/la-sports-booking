// Business Intelligence Engine for LA Sports
// Advanced analytics, revenue tracking, and business insights

class BusinessIntelligenceEngine {
    constructor() {
        this.revenueData = new Map();
        this.customerAnalytics = new Map();
        this.bookingAnalytics = new Map();
        this.performanceMetrics = new Map();
        this.alerts = [];
        this.predictions = new Map();
        this.init();
    }

    init() {
        this.setupRevenueTracking();
        this.setupCustomerAnalytics();
        this.setupBookingAnalytics();
        this.setupPredictiveAnalytics();
        this.setupAlertSystem();
        this.initializeDataStorage();
        console.log('📈 Business Intelligence Engine initialized');
    }

    // Revenue Tracking
    setupRevenueTracking() {
        this.trackRevenueByTime();
        this.trackRevenueBySource();
        this.trackRevenueByCustomer();
        this.trackRevenueTrends();
        this.setupFinancialReporting();
    }

    trackRevenueByTime() {
        // Track revenue by different time dimensions
        const bookings = this.getBookingsData();

        // Revenue by day of week
        const revenueByDay = new Array(7).fill(0);
        // Revenue by time slot
        const revenueByTime = new Map();
        // Revenue by week
        const revenueByWeek = new Map();

        bookings.forEach(booking => {
            const date = new Date(booking.date);
            const dayOfWeek = date.getDay();
            const time = booking.time;
            const week = this.getWeekNumber(date);

            // Revenue by day
            revenueByDay[dayOfWeek] += booking.price || 0;

            // Revenue by time slot
            if (!revenueByTime.has(time)) {
                revenueByTime.set(time, 0);
            }
            revenueByTime.set(time, revenueByTime.get(time) + (booking.price || 0));

            // Revenue by week
            if (!revenueByWeek.has(week)) {
                revenueByWeek.set(week, 0);
            }
            revenueByWeek.set(week, revenueByWeek.get(week) + (booking.price || 0));
        });

        this.revenueData.set('byDay', revenueByDay);
        this.revenueData.set('byTime', revenueByTime);
        this.revenueData.set('byWeek', revenueByWeek);
    }

    trackRevenueBySource() {
        const bookings = this.getBookingsData();
        const revenueBySource = new Map();

        bookings.forEach(booking => {
            const source = booking.source || 'direct';
            if (!revenueBySource.has(source)) {
                revenueBySource.set(source, 0);
            }
            revenueBySource.set(source, revenueBySource.get(source) + (booking.price || 0));
        });

        this.revenueData.set('bySource', revenueBySource);
    }

    trackRevenueByCustomer() {
        const bookings = this.getBookingsData();
        const revenueByCustomer = new Map();

        bookings.forEach(booking => {
            const customer = booking.email;
            if (!revenueByCustomer.has(customer)) {
                revenueByCustomer.set(customer, 0);
            }
            revenueByCustomer.set(customer, revenueByCustomer.get(customer) + (booking.price || 0));
        });

        this.revenueData.set('byCustomer', revenueByCustomer);
    }

    trackRevenueTrends() {
        const bookings = this.getBookingsData();
        const dailyRevenue = new Map();

        bookings.forEach(booking => {
            const date = booking.date;
            if (!dailyRevenue.has(date)) {
                dailyRevenue.set(date, 0);
            }
            dailyRevenue.set(date, dailyRevenue.get(date) + (booking.price || 0));
        });

        // Calculate growth trends
        const revenueGrowth = this.calculateRevenueGrowth(dailyRevenue);
        this.revenueData.set('daily', dailyRevenue);
        this.revenueData.set('growth', revenueGrowth);
    }

    calculateRevenueGrowth(dailyRevenue) {
        const dates = Array.from(dailyRevenue.keys()).sort();
        const growthData = [];

        for (let i = 1; i < dates.length; i++) {
            const current = dailyRevenue.get(dates[i]);
            const previous = dailyRevenue.get(dates[i - 1]);
            const growth = previous > 0 ? ((current - previous) / previous) * 100 : 0;

            growthData.push({
                date: dates[i],
                revenue: current,
                growth: growth,
                growthType: growth > 0 ? 'positive' : growth < 0 ? 'negative' : 'neutral'
            });
        }

        return growthData;
    }

    // Customer Analytics
    setupCustomerAnalytics() {
        this.analyzeCustomerSegments();
        this.trackCustomerLifetimeValue();
        this.trackCustomerRetention();
        this.trackCustomerBehavior();
        this.generateCustomerInsights();
    }

    analyzeCustomerSegments() {
        const bookings = this.getBookingsData();
        const customers = new Map();

        bookings.forEach(booking => {
            const email = booking.email;
            if (!customers.has(email)) {
                customers.set(email, {
                    name: booking.name,
                    email: email,
                    bookings: [],
                    totalSpent: 0,
                    firstBooking: booking.date,
                    lastBooking: booking.date
                });
            }

            const customer = customers.get(email);
            customer.bookings.push(booking);
            customer.totalSpent += booking.price || 0;
            customer.lastBooking = booking.date;
        });

        // Segment customers
        const segments = {
            vip: [],
            regular: [],
            new: [],
            inactive: []
        };

        customers.forEach(customer => {
            const recency = this.getDaysSinceLastBooking(customer.lastBooking);
            const frequency = customer.bookings.length;
            const monetary = customer.totalSpent;

            if (frequency >= 10 && monetary >= 10000) {
                segments.vip.push(customer);
            } else if (frequency >= 3 && monetary >= 3000) {
                segments.regular.push(customer);
            } else if (recency < 30) {
                segments.new.push(customer);
            } else {
                segments.inactive.push(customer);
            }
        });

        this.customerAnalytics.set('segments', segments);
        this.customerAnalytics.set('all', Array.from(customers.values()));
    }

    trackCustomerLifetimeValue() {
        const customers = this.customerAnalytics.get('all') || [];
        const clvData = new Map();

        customers.forEach(customer => {
            const clv = this.calculateCLV(customer);
            clvData.set(customer.email, {
                customer: customer,
                clv: clv,
                projectedRevenue: this.projectCustomerRevenue(customer),
                retentionProbability: this.calculateRetentionProbability(customer)
            });
        });

        this.customerAnalytics.set('clv', clvData);
    }

    calculateCLV(customer) {
        // Simple CLV calculation: Average Revenue × Booking Frequency × Expected Lifespan
        const avgRevenue = customer.totalSpent / customer.bookings.length;
        const bookingFrequency = customer.bookings.length;
        const expectedLifespan = 24; // months

        return avgRevenue * bookingFrequency * expectedLifespan;
    }

    projectCustomerRevenue(customer) {
        // Project future revenue based on historical patterns
        const avgBookingValue = customer.totalSpent / customer.bookings.length;
        const avgBookingInterval = this.calculateAverageBookingInterval(customer.bookings);
        const projectedMonths = 12;

        const projectedBookings = projectedMonths / (avgBookingInterval / 30);
        return avgBookingValue * projectedBookings;
    }

    calculateRetentionProbability(customer) {
        const recency = this.getDaysSinceLastBooking(customer.lastBooking);
        const frequency = customer.bookings.length;
        const totalDays = Math.max(1, this.getDaysSinceFirstBooking(customer.firstBooking));

        // Simple retention score based on recency and frequency
        const recencyScore = Math.max(0, 100 - recency);
        const frequencyScore = Math.min(100, frequency * 10);
        const overallScore = (recencyScore + frequencyScore) / 2;

        return overallScore / 100;
    }

    trackCustomerRetention() {
        const customers = this.customerAnalytics.get('all') || [];
        const retentionData = {
            totalCustomers: customers.length,
            activeCustomers: 0,
            newCustomers: 0,
            returningCustomers: 0,
            churnedCustomers: 0,
            retentionRate: 0,
            churnRate: 0
        };

        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const ninetyDaysAgo = new Date();
        ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

        customers.forEach(customer => {
            const daysSinceLastBooking = this.getDaysSinceLastBooking(customer.lastBooking);
            const daysSinceFirstBooking = this.getDaysSinceFirstBooking(customer.firstBooking);

            if (daysSinceLastBooking < 30) {
                retentionData.activeCustomers++;
            }

            if (daysSinceFirstBooking < 30) {
                retentionData.newCustomers++;
            } else if (daysSinceLastBooking < 30) {
                retentionData.returningCustomers++;
            } else if (daysSinceLastBooking > 90) {
                retentionData.churnedCustomers++;
            }
        });

        retentionData.retentionRate = retentionData.totalCustomers > 0 ?
            ((retentionData.activeCustomers / retentionData.totalCustomers) * 100).toFixed(1) : 0;
        retentionData.churnRate = retentionData.totalCustomers > 0 ?
            ((retentionData.churnedCustomers / retentionData.totalCustomers) * 100).toFixed(1) : 0;

        this.customerAnalytics.set('retention', retentionData);
    }

    trackCustomerBehavior() {
        const customers = this.customerAnalytics.get('all') || [];
        const behaviorData = new Map();

        customers.forEach(customer => {
            const behavior = {
                preferredTimeSlots: this.getPreferredTimeSlots(customer.bookings),
                bookingPattern: this.getBookingPattern(customer.bookings),
                seasonality: this.getSeasonalityPattern(customer.bookings),
                advanceBooking: this.getAdvanceBookingPattern(customer.bookings)
            };

            behaviorData.set(customer.email, behavior);
        });

        this.customerAnalytics.set('behavior', behaviorData);
    }

    // Booking Analytics
    setupBookingAnalytics() {
        this.analyzeBookingPatterns();
        this.trackPeakHours();
        this.analyzeCancellationPatterns();
        this.trackFacilityUtilization();
        this.generateBookingInsights();
    }

    analyzeBookingPatterns() {
        const bookings = this.getBookingsData();
        const patterns = {
            dailyPattern: new Array(24).fill(0),
            weeklyPattern: new Array(7).fill(0),
            monthlyPattern: new Array(12).fill(0),
            seasonalPattern: { winter: 0, spring: 0, summer: 0, monsoon: 0 }
        };

        bookings.forEach(booking => {
            const date = new Date(booking.date);
            const hour = parseInt(booking.time.split(':')[0]);
            const dayOfWeek = date.getDay();
            const month = date.getMonth();
            const season = this.getSeason(month);

            patterns.dailyPattern[hour]++;
            patterns.weeklyPattern[dayOfWeek]++;
            patterns.monthlyPattern[month]++;
            patterns.seasonalPattern[season]++;
        });

        this.bookingAnalytics.set('patterns', patterns);
    }

    trackPeakHours() {
        const bookings = this.getBookingsData();
        const hourAnalysis = new Map();

        // Analyze each hour of operation (6 AM to 10 PM)
        for (let hour = 6; hour <= 22; hour++) {
            const hourBookings = bookings.filter(b => parseInt(b.time.split(':')[0]) === hour);
            const revenue = hourBookings.reduce((sum, b) => sum + (b.price || 0), 0);

            hourAnalysis.set(`${hour}:00`, {
                bookings: hourBookings.length,
                revenue: revenue,
                occupancy: this.calculateOccupancy(hourBookings.length),
                averageRevenue: hourBookings.length > 0 ? revenue / hourBookings.length : 0
            });
        }

        this.bookingAnalytics.set('peakHours', hourAnalysis);
    }

    analyzeCancellationPatterns() {
        // Analyze cancellation patterns if cancellation data is available
        const bookings = this.getBookingsData();
        const cancellationData = {
            totalBookings: bookings.length,
            cancellations: 0,
            cancellationRate: 0,
            cancellationByTime: new Map(),
            cancellationByReason: new Map()
        };

        // This would be enhanced with actual cancellation data
        this.bookingAnalytics.set('cancellations', cancellationData);
    }

    trackFacilityUtilization() {
        const bookings = this.getBookingsData();
        const utilization = {
            totalSlots: 0,
            bookedSlots: bookings.length,
            utilizationRate: 0,
            peakUtilization: 0,
            offPeakUtilization: 0,
            revenuePerSlot: 0
        };

        // Calculate total possible slots (16 hours/day * 7 days/week * time slots per hour)
        const totalSlots = 16 * 7 * 1; // Assuming 1 slot per hour
        utilization.totalSlots = totalSlots;
        utilization.bookedSlots = bookings.length;
        utilization.utilizationRate = totalSlots > 0 ? (bookings.length / totalSlots * 100).toFixed(1) : 0;
        utilization.revenuePerSlot = bookings.length > 0 ?
            (bookings.reduce((sum, b) => sum + (b.price || 0), 0) / bookings.length).toFixed(2) : 0;

        // Separate peak and off-peak utilization
        const peakSlots = bookings.filter(b => {
            const hour = parseInt(b.time.split(':')[0]);
            return hour >= 16 && hour <= 20; // Peak hours 4 PM - 8 PM
        });

        const offPeakSlots = bookings.filter(b => {
            const hour = parseInt(b.time.split(':')[0]);
            return hour < 16 || hour > 20;
        });

        utilization.peakUtilization = totalSlots > 0 ? (peakSlots.length / totalSlots * 100).toFixed(1) : 0;
        utilization.offPeakUtilization = totalSlots > 0 ? (offPeakSlots.length / totalSlots * 100).toFixed(1) : 0;

        this.bookingAnalytics.set('utilization', utilization);
    }

    // Predictive Analytics
    setupPredictiveAnalytics() {
        this.generateRevenueForecast();
        this.predictBookingDemand();
        this.predictCustomerChurn();
        this.generateBusinessInsights();
    }

    generateRevenueForecast() {
        const dailyRevenue = this.revenueData.get('daily') || new Map();
        const forecastDays = 30;
        const forecast = [];

        // Simple moving average forecast
        const sortedDates = Array.from(dailyRevenue.keys()).sort();
        const recentRevenue = sortedDates.slice(-14).map(date => dailyRevenue.get(date));
        const averageRevenue = recentRevenue.reduce((sum, rev) => sum + rev, 0) / recentRevenue.length;

        // Generate forecast
        for (let i = 1; i <= forecastDays; i++) {
            const forecastDate = new Date();
            forecastDate.setDate(forecastDate.getDate() + i);

            // Add some randomness and seasonality
            const dayOfWeek = forecastDate.getDay();
            const dayOfWeekMultiplier = this.getDayOfWeekMultiplier(dayOfWeek);
            const seasonalMultiplier = this.getSeasonalMultiplier(forecastDate.getMonth());

            const forecastedRevenue = averageRevenue * dayOfWeekMultiplier * seasonalMultiplier * (0.9 + Math.random() * 0.2);

            forecast.push({
                date: forecastDate.toISOString().split('T')[0],
                forecastedRevenue: Math.round(forecastedRevenue),
                confidence: this.calculateForecastConfidence(recentRevenue, i)
            });
        }

        this.predictions.set('revenue', forecast);
    }

    predictBookingDemand() {
        const patterns = this.bookingAnalytics.get('patterns');
        if (!patterns) return;

        const demandForecast = [];
        const nextWeekDays = 7;

        for (let i = 0; i < nextWeekDays; i++) {
            const forecastDate = new Date();
            forecastDate.setDate(forecastDate.getDate() + i);
            const dayOfWeek = forecastDate.getDay();

            // Use historical patterns to predict demand
            const baseDemand = patterns.weeklyPattern[dayOfWeek] || 0;
            const seasonalFactor = this.getSeasonalMultiplier(forecastDate.getMonth());
            const weatherFactor = this.getWeatherFactor(forecastDate); // Would integrate with weather API

            const predictedDemand = Math.round(baseDemand * seasonalFactor * weatherFactor);

            demandForecast.push({
                date: forecastDate.toISOString().split('T')[0],
                predictedBookings: predictedDemand,
                dayOfWeek: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][dayOfWeek],
                confidence: this.calculateDemandConfidence(baseDemand, seasonalFactor)
            });
        }

        this.predictions.set('demand', demandForecast);
    }

    predictCustomerChurn() {
        const customers = this.customerAnalytics.get('all') || [];
        const churnPredictions = [];

        customers.forEach(customer => {
            const churnProbability = this.calculateChurnProbability(customer);
            const riskLevel = this.getChurnRiskLevel(churnProbability);

            churnPredictions.push({
                customer: customer,
                churnProbability: churnProbability,
                riskLevel: riskLevel,
                recommendedAction: this.getChurnIntervention(churnProbability, customer)
            });
        });

        this.predictions.set('churn', churnPredictions);
    }

    generateBusinessInsights() {
        const insights = [];

        // Revenue insights
        const revenueGrowth = this.revenueData.get('growth') || [];
        if (revenueGrowth.length > 0) {
            const avgGrowth = revenueGrowth.reduce((sum, g) => sum + g.growth, 0) / revenueGrowth.length;
            if (avgGrowth > 10) {
                insights.push({
                    type: 'positive',
                    category: 'revenue',
                    title: 'Strong Revenue Growth',
                    description: `Average revenue growth of ${avgGrowth.toFixed(1)}% indicates strong business performance`,
                    impact: 'high',
                    action: 'Consider scaling operations and marketing efforts'
                });
            } else if (avgGrowth < 0) {
                insights.push({
                    type: 'warning',
                    category: 'revenue',
                    title: 'Revenue Decline Detected',
                    description: `Average revenue decline of ${Math.abs(avgGrowth).toFixed(1)}% requires attention`,
                    impact: 'high',
                    action: 'Review pricing strategy and marketing effectiveness'
                });
            }
        }

        // Customer insights
        const segments = this.customerAnalytics.get('segments');
        if (segments) {
            const vipRatio = segments.vip.length / (segments.vip.length + segments.regular.length + segments.new.length);
            if (vipRatio < 0.1) {
                insights.push({
                    type: 'warning',
                    category: 'customers',
                    title: 'Low VIP Customer Ratio',
                    description: `Only ${(vipRatio * 100).toFixed(1)}% of customers are VIPs`,
                    impact: 'medium',
                    action: 'Implement loyalty program to increase customer retention'
                });
            }
        }

        // Utilization insights
        const utilization = this.bookingAnalytics.get('utilization');
        if (utilization) {
            if (utilization.utilizationRate < 50) {
                insights.push({
                    type: 'warning',
                    category: 'operations',
                    title: 'Low Facility Utilization',
                    description: `Facility utilization at ${utilization.utilizationRate}% below optimal levels`,
                    impact: 'medium',
                    action: 'Consider promotional pricing during off-peak hours'
                });
            }
        }

        this.predictions.set('insights', insights);
    }

    // Alert System
    setupAlertSystem() {
        this.checkRevenueAlerts();
        this.checkCustomerAlerts();
        this.checkOperationalAlerts();
        this.setupRealTimeAlerts();
    }

    checkRevenueAlerts() {
        const dailyRevenue = this.revenueData.get('daily') || new Map();
        const today = new Date().toISOString().split('T')[0];
        const todayRevenue = dailyRevenue.get(today) || 0;

        // Alert on low daily revenue
        if (todayRevenue < 5000) {
            this.createAlert('revenue', 'low_daily_revenue', {
                message: `Low daily revenue: ₹${todayRevenue}`,
                severity: 'warning',
                action: 'Review daily operations and marketing'
            });
        }

        // Alert on revenue trends
        const revenueGrowth = this.revenueData.get('growth') || [];
        if (revenueGrowth.length > 7) {
            const weeklyGrowth = revenueGrowth.slice(-7).reduce((sum, g) => sum + g.growth, 0) / 7;
            if (weeklyGrowth < -10) {
                this.createAlert('revenue', 'declining_trend', {
                    message: `Revenue declining by ${Math.abs(weeklyGrowth).toFixed(1)}% weekly`,
                    severity: 'high',
                    action: 'Immediate review of pricing and marketing strategy'
                });
            }
        }
    }

    checkCustomerAlerts() {
        const customers = this.customerAnalytics.get('all') || [];
        const retention = this.customerAnalytics.get('retention');

        // Alert on customer churn
        if (retention && retention.churnRate > 20) {
            this.createAlert('customer', 'high_churn', {
                message: `Customer churn rate at ${retention.churnRate}%`,
                severity: 'high',
                action: 'Implement customer retention strategies'
            });
        }

        // Alert on new customer acquisition
        const newCustomers = customers.filter(c => this.getDaysSinceFirstBooking(c.firstBooking) < 30);
        if (newCustomers.length < 5) {
            this.createAlert('customer', 'low_acquisition', {
                message: `Only ${newCustomers.length} new customers in last 30 days`,
                severity: 'warning',
                action: 'Increase marketing efforts for customer acquisition'
            });
        }
    }

    checkOperationalAlerts() {
        const utilization = this.bookingAnalytics.get('utilization');

        if (utilization) {
            // Alert on facility utilization
            if (utilization.utilizationRate > 90) {
                this.createAlert('operations', 'high_utilization', {
                    message: `Facility utilization at ${utilization.utilizationRate}%`,
                    severity: 'info',
                    action: 'Consider expanding capacity or optimizing scheduling'
                });
            }

            // Alert on revenue per slot
            if (utilization.revenuePerSlot < 500) {
                this.createAlert('operations', 'low_revenue_per_slot', {
                    message: `Low revenue per slot: ₹${utilization.revenuePerSlot}`,
                    severity: 'warning',
                    action: 'Review pricing strategy and target high-value customers'
                });
            }
        }
    }

    setupRealTimeAlerts() {
        // Check for real-time alerts every minute
        setInterval(() => {
            this.checkRealTimeMetrics();
        }, 60000);
    }

    checkRealTimeMetrics() {
        // Check for unusual booking patterns
        const bookings = this.getBookingsData();
        const todayBookings = bookings.filter(b => {
            const bookingDate = new Date(b.date);
            const today = new Date();
            return bookingDate.toDateString() === today.toDateString();
        });

        // Alert on unusual booking volume
        if (todayBookings.length > 20) {
            this.createAlert('realtime', 'high_booking_volume', {
                message: `Unusually high booking volume: ${todayBookings.length} bookings today`,
                severity: 'info',
                action: 'Ensure sufficient staff and resources are available'
            });
        }
    }

    createAlert(category, type, data) {
        const alert = {
            id: this.generateAlertId(),
            category,
            type,
            data,
            timestamp: Date.now(),
            acknowledged: false,
            resolved: false
        };

        this.alerts.push(alert);
        this.storeAlert(alert);
        this.notifyAlert(alert);
    }

    // Financial Reporting
    setupFinancialReporting() {
        this.generateFinancialReports();
        this.trackKeyMetrics();
        this.setupBudgetTracking();
    }

    generateFinancialReports() {
        const reports = {
            incomeStatement: this.generateIncomeStatement(),
            balanceSheet: this.generateBalanceSheet(),
            cashFlow: this.generateCashFlow(),
            keyMetrics: this.generateKeyMetrics()
        };

        this.revenueData.set('financialReports', reports);
    }

    generateIncomeStatement() {
        const bookings = this.getBookingsData();
        const totalRevenue = bookings.reduce((sum, b) => sum + (b.price || 0), 0);

        // Simple income statement (would be enhanced with actual cost data)
        return {
            revenue: totalRevenue,
            costOfGoodsSold: totalRevenue * 0.3, // Assumed 30% COGS
            grossProfit: totalRevenue * 0.7,
            operatingExpenses: totalRevenue * 0.4, // Assumed 40% operating expenses
            netIncome: totalRevenue * 0.3
        };
    }

    generateBalanceSheet() {
        // Simplified balance sheet
        return {
            assets: {
                cash: 50000,
                accountsReceivable: 15000,
                equipment: 200000,
                totalAssets: 265000
            },
            liabilities: {
                accountsPayable: 10000,
                loans: 50000,
                totalLiabilities: 60000
            },
            equity: {
                ownerEquity: 205000,
                totalEquity: 205000
            }
        };
    }

    generateCashFlow() {
        // Simplified cash flow statement
        return {
            operatingCashFlow: 25000,
            investingCashFlow: -10000,
            financingCashFlow: 5000,
            netCashFlow: 20000
        };
    }

    generateKeyMetrics() {
        const bookings = this.getBookingsData();
        const totalRevenue = bookings.reduce((sum, b) => sum + (b.price || 0), 0);

        return {
            revenuePerCustomer: bookings.length > 0 ? totalRevenue / bookings.length : 0,
            averageBookingValue: bookings.length > 0 ? totalRevenue / bookings.length : 0,
            bookingFrequency: this.calculateAverageBookingFrequency(bookings),
            customerLifetimeValue: this.calculateAverageCLV(),
            returnOnInvestment: 0.25, // Assumed 25% ROI
            profitMargin: 0.3 // Assumed 30% profit margin
        };
    }

    // Utility Methods
    getBookingsData() {
        return JSON.parse(localStorage.getItem('laSportsBookings')) || [];
    }

    getDaysSinceLastBooking(dateString) {
        const lastBooking = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now - lastBooking);
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }

    getDaysSinceFirstBooking(dateString) {
        const firstBooking = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now - firstBooking);
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }

    getWeekNumber(date) {
        const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
        const pastDaysOfYear = (date - firstDayOfYear) / 86400000;
        return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
    }

    getSeason(month) {
        if (month >= 2 && month <= 4) return 'spring';
        if (month >= 5 && month <= 8) return 'summer';
        if (month >= 9 && month <= 10) return 'monsoon';
        return 'winter';
    }

    getDayOfWeekMultiplier(dayOfWeek) {
        const multipliers = [0.8, 0.9, 0.95, 1.0, 1.0, 1.2, 1.3]; // Sun, Mon, Tue, Wed, Thu, Fri, Sat
        return multipliers[dayOfWeek];
    }

    getSeasonalMultiplier(month) {
        const seasonalMultipliers = {
            0: 0.8, 1: 0.8,   // Jan, Feb - Winter
            2: 0.9, 3: 1.0, 4: 1.1, // Mar, Apr, May - Spring
            5: 1.2, 6: 1.3, 7: 1.3, 8: 1.2, // Jun, Jul, Aug, Sep - Summer/Monsoon
            9: 1.0, 10: 0.9, 11: 0.8 // Oct, Nov, Dec - Monsoon/Winter
        };
        return seasonalMultipliers[month] || 1.0;
    }

    getWeatherFactor(date) {
        // This would integrate with a weather API
        // For now, assume good weather
        return 1.0;
    }

    calculateOccupancy(bookingsCount) {
        const maxCapacity = 1; // Assuming 1 booking per time slot
        return Math.min((bookingsCount / maxCapacity) * 100, 100);
    }

    calculateForecastConfidence(historicalData, daysAhead) {
        // Confidence decreases with forecast distance
        const baseConfidence = 0.8;
        const distanceDecay = daysAhead * 0.02;
        return Math.max(0.5, baseConfidence - distanceDecay);
    }

    calculateDemandConfidence(baseDemand, seasonalFactor) {
        // Higher confidence for higher demand patterns
        const demandConfidence = Math.min(baseDemand / 10, 1.0);
        const seasonalConfidence = Math.abs(seasonalFactor - 1.0) < 0.1 ? 1.0 : 0.8;
        return (demandConfidence + seasonalConfidence) / 2;
    }

    calculateChurnProbability(customer) {
        const recency = this.getDaysSinceLastBooking(customer.lastBooking);
        const frequency = customer.bookings.length;
        const monetary = customer.totalSpent;

        // Simple churn probability calculation
        const recencyScore = Math.min(recency / 365, 1.0); // Higher recency = higher churn
        const frequencyScore = Math.max(0, 1 - frequency / 10); // Lower frequency = higher churn
        const monetaryScore = Math.max(0, 1 - monetary / 10000); // Lower monetary = higher churn

        return (recencyScore + frequencyScore + monetaryScore) / 3;
    }

    getChurnRiskLevel(probability) {
        if (probability > 0.7) return 'high';
        if (probability > 0.4) return 'medium';
        return 'low';
    }

    getChurnIntervention(probability, customer) {
        if (probability > 0.7) {
            return 'Immediate retention campaign with special offers';
        } else if (probability > 0.4) {
            return 'Regular engagement and loyalty rewards';
        }
        return 'Maintain regular communication';
    }

    generateAlertId() {
        return 'alert_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    storeAlert(alert) {
        const alerts = JSON.parse(localStorage.getItem('laSportsAlerts')) || [];
        alerts.push(alert);
        localStorage.setItem('laSportsAlerts', JSON.stringify(alerts));
    }

    notifyAlert(alert) {
        console.log('🚨 Business Alert:', alert);
        // This would send notifications via email, SMS, or dashboard alerts
        if (window.showBusinessAlert) {
            window.showBusinessAlert(alert);
        }
    }

    calculateAverageBookingFrequency(bookings) {
        if (bookings.length < 2) return 0;
        const customerMap = new Map();

        bookings.forEach(booking => {
            const email = booking.email;
            if (!customerMap.has(email)) {
                customerMap.set(email, []);
            }
            customerMap.get(email).push(booking);
        });

        const frequencies = Array.from(customerMap.values()).map(customerBookings => {
            if (customerBookings.length < 2) return 0;
            const dates = customerBookings.map(b => new Date(b.date)).sort();
            const intervals = [];
            for (let i = 1; i < dates.length; i++) {
                intervals.push(dates[i] - dates[i - 1]);
            }
            return intervals.reduce((sum, interval) => sum + interval, 0) / intervals.length;
        });

        return frequencies.length > 0 ? frequencies.reduce((sum, freq) => sum + freq, 0) / frequencies.length : 0;
    }

    calculateAverageCLV() {
        const customers = this.customerAnalytics.get('all') || [];
        if (customers.length === 0) return 0;
        const totalCLV = customers.reduce((sum, customer) => sum + this.calculateCLV(customer), 0);
        return totalCLV / customers.length;
    }

    // Helper methods for customer behavior analysis
    getPreferredTimeSlots(bookings) {
        const timeCounts = new Map();
        bookings.forEach(booking => {
            const time = booking.time;
            timeCounts.set(time, (timeCounts.get(time) || 0) + 1);
        });
        return Array.from(timeCounts.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
            .map(([time, count]) => ({ time, count }));
    }

    getBookingPattern(bookings) {
        if (bookings.length < 2) return 'insufficient_data';
        const daysOfWeek = bookings.map(b => new Date(b.date).getDay());
        const mostCommonDay = this.getMostCommon(daysOfWeek);
        return ['weekend', 'weekday', 'mixed'][mostCommonDay % 3];
    }

    getSeasonalityPattern(bookings) {
        const seasons = bookings.map(b => this.getSeason(new Date(b.date).getMonth()));
        return this.getMostCommon(seasons);
    }

    getAdvanceBookingPattern(bookings) {
        if (bookings.length === 0) return 'insufficient_data';
        const advanceDays = bookings.map(b => this.getDaysSinceFirstBooking(b.date));
        const avgAdvance = advanceDays.reduce((sum, days) => sum + days, 0) / advanceDays.length;
        return avgAdvance < 7 ? 'short_term' : avgAdvance < 30 ? 'medium_term' : 'long_term';
    }

    getMostCommon(arr) {
        const counts = new Map();
        arr.forEach(item => counts.set(item, (counts.get(item) || 0) + 1));
        return Array.from(counts.entries()).sort((a, b) => b[1] - a[1])[0]?.[0];
    }

    calculateAverageBookingInterval(bookings) {
        if (bookings.length < 2) return 30; // Default to 30 days
        const dates = bookings.map(b => new Date(b.date)).sort();
        const intervals = [];
        for (let i = 1; i < dates.length; i++) {
            intervals.push(dates[i] - dates[i - 1]);
        }
        return intervals.reduce((sum, interval) => sum + interval, 0) / intervals.length;
    }

    initializeDataStorage() {
        // Initialize data storage for analytics
        if (!localStorage.getItem('laSportsAnalytics')) {
            localStorage.setItem('laSportsAnalytics', JSON.stringify({
                revenue: {},
                customers: {},
                bookings: {},
                alerts: [],
                predictions: {}
            }));
        }
    }

    // Public API
    getBusinessIntelligenceReport(dateRange = 30) {
        return {
            overview: this.getOverviewReport(),
            revenue: this.getRevenueReport(),
            customers: this.getCustomerReport(),
            bookings: this.getBookingReport(),
            predictions: this.getPredictionReport(),
            alerts: this.getAlertsReport(),
            insights: this.getInsightsReport()
        };
    }

    getOverviewReport() {
        const bookings = this.getBookingsData();
        const revenue = bookings.reduce((sum, b) => sum + (b.price || 0), 0);
        const customers = new Set(bookings.map(b => b.email)).size;

        return {
            totalRevenue: revenue,
            totalBookings: bookings.length,
            totalCustomers: customers,
            averageRevenuePerBooking: bookings.length > 0 ? revenue / bookings.length : 0,
            averageRevenuePerCustomer: customers > 0 ? revenue / customers : 0,
            growthRate: this.calculateGrowthRate(),
            utilizationRate: this.getUtilizationRate()
        };
    }

    getRevenueReport() {
        return {
            trends: this.revenueData.get('growth') || [],
            byTimeSlot: this.revenueData.get('byTime') || new Map(),
            byDayOfWeek: this.revenueData.get('byDay') || [],
            bySource: this.revenueData.get('bySource') || new Map(),
            forecast: this.predictions.get('revenue') || []
        };
    }

    getCustomerReport() {
        const segments = this.customerAnalytics.get('segments') || {};
        const retention = this.customerAnalytics.get('retention') || {};

        return {
            segments: segments,
            retention: retention,
            lifetimeValue: this.customerAnalytics.get('clv') || new Map(),
            behavior: this.customerAnalytics.get('behavior') || new Map(),
            churnPredictions: this.predictions.get('churn') || []
        };
    }

    getBookingReport() {
        return {
            patterns: this.bookingAnalytics.get('patterns') || {},
            peakHours: this.bookingAnalytics.get('peakHours') || new Map(),
            utilization: this.bookingAnalytics.get('utilization') || {},
            cancellations: this.bookingAnalytics.get('cancellations') || {},
            demandForecast: this.predictions.get('demand') || []
        };
    }

    getPredictionReport() {
        return {
            revenueForecast: this.predictions.get('revenue') || [],
            demandForecast: this.predictions.get('demand') || [],
            churnPredictions: this.predictions.get('churn') || [],
            insights: this.predictions.get('insights') || []
        };
    }

    getAlertsReport() {
        return {
            activeAlerts: this.alerts.filter(a => !a.resolved),
            recentAlerts: this.alerts.slice(-10),
            alertSummary: this.getAlertSummary()
        };
    }

    getInsightsReport() {
        const insights = this.predictions.get('insights') || [];
        return {
            actionableInsights: insights.filter(i => i.action),
            opportunities: insights.filter(i => i.type === 'positive'),
            risks: insights.filter(i => i.type === 'warning' || i.type === 'high')
        };
    }

    calculateGrowthRate() {
        const growth = this.revenueData.get('growth') || [];
        if (growth.length < 2) return 0;
        const recentGrowth = growth.slice(-7);
        return recentGrowth.reduce((sum, g) => sum + g.growth, 0) / recentGrowth.length;
    }

    getUtilizationRate() {
        const utilization = this.bookingAnalytics.get('utilization');
        return utilization ? utilization.utilizationRate : 0;
    }

    getAlertSummary() {
        const activeAlerts = this.alerts.filter(a => !a.resolved);
        return {
            total: activeAlerts.length,
            bySeverity: {
                high: activeAlerts.filter(a => a.data.severity === 'high').length,
                medium: activeAlerts.filter(a => a.data.severity === 'medium').length,
                low: activeAlerts.filter(a => a.data.severity === 'low').length
            },
            byCategory: {
                revenue: activeAlerts.filter(a => a.category === 'revenue').length,
                customer: activeAlerts.filter(a => a.category === 'customer').length,
                operations: activeAlerts.filter(a => a.category === 'operations').length
            }
        };
    }

    exportBusinessIntelligence(format = 'json') {
        const report = this.getBusinessIntelligenceReport();
        const exportData = {
            report,
            exportDate: new Date().toISOString(),
            version: '1.0'
        };

        if (format === 'json') {
            return JSON.stringify(exportData, null, 2);
        } else if (format === 'csv') {
            return this.convertToCSV(exportData);
        }

        return exportData;
    }

    convertToCSV(data) {
        // Convert business intelligence data to CSV format
        // This would be implemented based on specific reporting requirements
        return 'CSV export would be implemented here';
    }
}

// Initialize Business Intelligence Engine
const businessIntelligenceEngine = new BusinessIntelligenceEngine();

// Export for use in other scripts
window.businessIntelligenceEngine = businessIntelligenceEngine;

// Global functions for business intelligence
window.getBusinessReport = () => {
    return businessIntelligenceEngine.getBusinessIntelligenceReport();
};

window.exportBusinessData = (format) => {
    return businessIntelligenceEngine.exportBusinessIntelligence(format);
};