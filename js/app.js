/**
 * ShoreSquad Web App
 * Main JavaScript file for beach cleanup coordination app
 * Features: Weather tracking, map integration, event management, social features
 */

class ShoreSquad {
    constructor() {
        // App state
        this.currentUser = null;
        this.map = null;
        this.nextCleanupMap = null;
        this.events = [];
        this.crew = [];
        this.weatherData = null;
        
        // Configuration
        this.config = {
            neaApiBaseUrl: 'https://api.data.gov.sg/v1', // Singapore NEA API
            defaultCenter: [1.3521, 103.8198], // Singapore coordinates
            defaultZoom: 11
        };
        
        // Bind methods
        this.init = this.init.bind(this);
        this.handleNavigation = this.handleNavigation.bind(this);
        this.initializeWeather = this.initializeWeather.bind(this);
        this.initializeMap = this.initializeMap.bind(this);
        this.loadEvents = this.loadEvents.bind(this);
        
        // Initialize app when DOM is ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', this.init);
        } else {
            this.init();
        }
    }
    
    /**
     * Initialize the application
     */
    async init() {
        console.log('🌊 ShoreSquad app initializing...');
        
        try {
            // Show loading state
            this.showLoading(true);
            
            // Initialize core components
            await Promise.all([
                this.initializeNavigation(),
                this.initializeWeather(),
                this.initializeMap(),
                this.initializeNextCleanupMap(),
                this.loadEvents(),
                this.initializeSocialFeatures()
            ]);
            
            // Setup event listeners
            this.setupEventListeners();
            
            // Initialize Progressive Web App features
            this.initializePWA();
            
            console.log('✅ ShoreSquad app initialized successfully!');
            
        } catch (error) {
            console.error('❌ Error initializing ShoreSquad app:', error);
            this.showToast('Failed to initialize app. Please refresh the page.', 'error');
        } finally {
            this.showLoading(false);
        }
    }
    
    /**
     * Initialize navigation functionality
     */
    initializeNavigation() {
        const navToggle = document.querySelector('.nav-toggle');
        const navMenu = document.querySelector('.nav-menu');
        const navLinks = document.querySelectorAll('.nav-link');
        
        // Mobile menu toggle
        if (navToggle && navMenu) {
            navToggle.addEventListener('click', () => {
                const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
                navToggle.setAttribute('aria-expanded', !isExpanded);
                navMenu.classList.toggle('active');
                
                // Animate hamburger lines
                const lines = navToggle.querySelectorAll('.hamburger-line');
                lines.forEach((line, index) => {
                    if (navMenu.classList.contains('active')) {
                        if (index === 0) line.style.transform = 'rotate(45deg) translate(5px, 5px)';
                        if (index === 1) line.style.opacity = '0';
                        if (index === 2) line.style.transform = 'rotate(-45deg) translate(7px, -6px)';
                    } else {
                        line.style.transform = 'none';
                        line.style.opacity = '1';
                    }
                });
            });
        }
        
        // Navigation link handling
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const target = link.getAttribute('href');
                this.handleNavigation(target);
                
                // Update active state
                navLinks.forEach(l => l.classList.remove('active'));
                link.classList.add('active');
                
                // Close mobile menu
                if (navMenu.classList.contains('active')) {
                    navToggle.click();
                }
            });
        });
    }
    
    /**
     * Handle navigation between sections
     */
    handleNavigation(target) {
        // Smooth scroll to target section
        const element = document.querySelector(target);
        if (element) {
            const headerHeight = document.querySelector('.header').offsetHeight;
            const elementPosition = element.offsetTop - headerHeight;
            
            window.scrollTo({
                top: elementPosition,
                behavior: 'smooth'
            });
        }
        
        // Update URL without reload (if using hash routing)
        if (history.pushState) {
            history.pushState(null, null, target);
        }
    }
    
    /**
     * Initialize weather functionality using Singapore NEA API
     */
    async initializeWeather() {
        try {
            // Use Singapore coordinates for NEA API
            await this.fetchNEAWeather();
            
            // Update weather every 30 minutes (NEA updates frequently)
            setInterval(() => {
                this.fetchNEAWeather();
            }, 30 * 60 * 1000);
            
        } catch (error) {
            console.warn('Weather initialization failed:', error);
            this.updateWeatherDisplay({
                location: 'Singapore',
                temperature: '--',
                description: 'Weather unavailable',
                windSpeed: '--',
                humidity: '--'
            });
        }
    }
    
    /**
     * Get user's current position
     */
    getCurrentPosition() {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                reject(new Error('Geolocation not supported'));
                return;
            }
            
            navigator.geolocation.getCurrentPosition(resolve, reject, {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 5 * 60 * 1000 // 5 minutes
            });
        });
    }
    
    /**
     * Fetch weather data from Singapore NEA API
     */
    async fetchNEAWeather() {
        try {
            // Fetch current weather conditions
            const [airTempResponse, rainForecastResponse, windResponse, humidityResponse] = await Promise.all([
                fetch(`${this.config.neaApiBaseUrl}/environment/air-temperature`),
                fetch(`${this.config.neaApiBaseUrl}/environment/2-hour-weather-forecast`),
                fetch(`${this.config.neaApiBaseUrl}/environment/wind-speed`),
                fetch(`${this.config.neaApiBaseUrl}/environment/relative-humidity`)
            ]);

            const airTempData = await airTempResponse.json();
            const rainForecastData = await rainForecastResponse.json();
            const windData = await windResponse.json();
            const humidityData = await humidityResponse.json();

            // Process the data for Pasir Ris area or closest station
            const pasirRisWeather = this.processNEAData(airTempData, rainForecastData, windData, humidityData);
            
            this.weatherData = pasirRisWeather;
            this.updateWeatherDisplay(pasirRisWeather);
            
            // Fetch 4-day forecast
            await this.fetch4DayForecast();
            
        } catch (error) {
            console.error('Error fetching NEA weather:', error);
            // Fallback to simulated data for demo
            await this.fetchFallbackWeather();
        }
    }

    /**
     * Process NEA API data for weather display
     */
    processNEAData(airTempData, rainForecastData, windData, humidityData) {
        try {
            // Find data for East region (closest to Pasir Ris)
            const eastRegionData = rainForecastData.items[0]?.forecasts?.find(f => 
                f.area.toLowerCase().includes('east') || 
                f.area.toLowerCase().includes('pasir ris') ||
                f.area.toLowerCase().includes('changi')
            ) || rainForecastData.items[0]?.forecasts[0];

            // Get temperature from East region stations
            const tempReading = airTempData.items[0]?.readings?.find(r => 
                r.station_id === 'S50' || // Pasir Ris
                r.station_id === 'S24'    // Changi
            ) || airTempData.items[0]?.readings[0];

            // Get wind data
            const windReading = windData.items[0]?.readings?.find(r => 
                r.station_id === 'S50' || 
                r.station_id === 'S24'
            ) || windData.items[0]?.readings[0];

            // Get humidity data  
            const humidityReading = humidityData.items[0]?.readings?.find(r => 
                r.station_id === 'S50' || 
                r.station_id === 'S24'
            ) || humidityData.items[0]?.readings[0];

            return {
                location: 'Pasir Ris, Singapore',
                temperature: Math.round(tempReading?.value || 28),
                description: this.mapNEAForecast(eastRegionData?.forecast || 'Partly Cloudy'),
                windSpeed: Math.round((windReading?.value || 10) * 3.6), // Convert m/s to km/h
                humidity: Math.round(humidityReading?.value || 75),
                forecast: eastRegionData?.forecast || 'Partly Cloudy'
            };
        } catch (error) {
            console.error('Error processing NEA data:', error);
            throw error;
        }
    }

    /**
     * Map NEA forecast descriptions to user-friendly terms
     */
    mapNEAForecast(neaForecast) {
        const forecastMap = {
            'Partly Cloudy': 'partly cloudy',
            'Cloudy': 'cloudy',
            'Fair': 'clear',
            'Fair (Day)': 'sunny',
            'Fair (Night)': 'clear',
            'Light Rain': 'light rain',
            'Moderate Rain': 'moderate rain',
            'Heavy Rain': 'heavy rain',
            'Thundery Showers': 'thunderstorms',
            'Heavy Thundery Showers': 'heavy thunderstorms',
            'Hazy': 'hazy',
            'Windy': 'windy'
        };
        
        return forecastMap[neaForecast] || neaForecast.toLowerCase();
    }

    /**
     * Fetch 4-day weather forecast
     */
    async fetch4DayForecast() {
        try {
            const response = await fetch(`${this.config.neaApiBaseUrl}/environment/4-day-weather-forecast`);
            const forecastData = await response.json();
            
            if (forecastData.items && forecastData.items.length > 0) {
                const forecasts = forecastData.items[0].forecasts;
                this.render4DayForecast(forecasts);
            }
        } catch (error) {
            console.error('Error fetching 4-day forecast:', error);
            // Show fallback forecast
            this.renderFallback4DayForecast();
        }
    }

    /**
     * Fallback weather data if NEA API fails
     */
    async fetchFallbackWeather() {
        const fallbackWeather = {
            location: 'Pasir Ris, Singapore',
            temperature: Math.round(26 + Math.random() * 6), // 26-32°C
            description: ['partly cloudy', 'sunny', 'light rain', 'cloudy'][Math.floor(Math.random() * 4)],
            windSpeed: Math.round(8 + Math.random() * 12), // 8-20 km/h
            humidity: Math.round(65 + Math.random() * 25) // 65-90%
        };
        
        this.weatherData = fallbackWeather;
        this.updateWeatherDisplay(fallbackWeather);
        this.renderFallback4DayForecast();
    }
    
    /**
     * Render 4-day forecast from NEA data
     */
    render4DayForecast(forecasts) {
        const forecastGrid = document.getElementById('forecast-grid');
        if (!forecastGrid || !forecasts) return;

        const forecastHTML = forecasts.slice(0, 4).map((forecast, index) => {
            const date = new Date(forecast.date);
            const dayName = index === 0 ? 'Today' : date.toLocaleDateString('en-SG', { weekday: 'short' });
            const dateStr = date.toLocaleDateString('en-SG', { month: 'short', day: 'numeric' });
            
            // Get weather icon based on forecast
            const icon = this.getWeatherIcon(forecast.forecast);
            
            return `
                <div class="forecast-card" style="
                    background: rgba(255, 255, 255, 0.15);
                    backdrop-filter: blur(10px);
                    border-radius: 12px;
                    padding: 16px;
                    text-align: center;
                    border: 1px solid rgba(255, 255, 255, 0.2);
                    color: white;
                ">
                    <div class="forecast-day" style="font-weight: 600; font-size: 14px; margin-bottom: 4px;">${dayName}</div>
                    <div class="forecast-date" style="font-size: 12px; opacity: 0.8; margin-bottom: 12px;">${dateStr}</div>
                    <div class="forecast-icon" style="font-size: 32px; margin-bottom: 8px;">${icon}</div>
                    <div class="forecast-temps" style="margin-bottom: 8px;">
                        <div class="temp-high" style="font-weight: 600; font-size: 16px;">${forecast.temperature.high}°</div>
                        <div class="temp-low" style="font-size: 14px; opacity: 0.8;">${forecast.temperature.low}°</div>
                    </div>
                    <div class="forecast-desc" style="font-size: 11px; opacity: 0.9; line-height: 1.3;">
                        ${this.mapNEAForecast(forecast.forecast)}
                    </div>
                </div>
            `;
        }).join('');

        forecastGrid.innerHTML = forecastHTML;
    }

    /**
     * Render fallback 4-day forecast
     */
    renderFallback4DayForecast() {
        const forecastGrid = document.getElementById('forecast-grid');
        if (!forecastGrid) return;

        const today = new Date();
        const fallbackForecasts = [];
        
        for (let i = 0; i < 4; i++) {
            const date = new Date(today);
            date.setDate(today.getDate() + i);
            
            fallbackForecasts.push({
                date: date.toISOString().split('T')[0],
                temperature: {
                    high: Math.round(29 + Math.random() * 4), // 29-33°C
                    low: Math.round(24 + Math.random() * 3)   // 24-27°C
                },
                forecast: ['Partly Cloudy', 'Fair (Day)', 'Light Rain', 'Thundery Showers'][Math.floor(Math.random() * 4)]
            });
        }

        this.render4DayForecast(fallbackForecasts);
    }

    /**
     * Get weather icon for forecast condition
     */
    getWeatherIcon(forecast) {
        const iconMap = {
            'Fair': '☀️',
            'Fair (Day)': '☀️',
            'Fair (Night)': '🌙',
            'Partly Cloudy': '⛅',
            'Cloudy': '☁️',
            'Light Rain': '🌦️',
            'Moderate Rain': '🌧️',
            'Heavy Rain': '⛈️',
            'Thundery Showers': '⛈️',
            'Heavy Thundery Showers': '⛈️',
            'Hazy': '🌫️',
            'Windy': '💨'
        };
        
        return iconMap[forecast] || '⛅';
    }
    
    /**
     * Update weather display in UI
     */
    updateWeatherDisplay(weather) {
        const elements = {
            location: document.getElementById('weather-location'),
            temp: document.getElementById('weather-temp'),
            desc: document.getElementById('weather-desc'),
            wind: document.getElementById('wind-speed'),
            humidity: document.getElementById('humidity')
        };
        
        if (elements.location) elements.location.textContent = weather.location;
        if (elements.temp) elements.temp.textContent = `${weather.temperature}°C`;
        if (elements.desc) elements.desc.textContent = weather.description;
        if (elements.wind) elements.wind.textContent = weather.windSpeed;
        if (elements.humidity) elements.humidity.textContent = `${weather.humidity}%`;
    }
    
    /**
     * Initialize interactive map
     */
    async initializeMap() {
        try {
            const mapContainer = document.getElementById('map');
            if (!mapContainer || typeof L === 'undefined') {
                throw new Error('Map container or Leaflet not found');
            }
            
            // Initialize Leaflet map
            this.map = L.map('map').setView(this.config.defaultCenter, this.config.defaultZoom);
            
            // Add tile layer (using OpenStreetMap for demo)
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '© OpenStreetMap contributors',
                maxZoom: 18
            }).addTo(this.map);
            
            // Add sample beach cleanup locations
            this.addSampleLocations();
            
            // Setup map event listeners
            this.setupMapListeners();
            
        } catch (error) {
            console.error('Error initializing map:', error);
            // Fallback: show static message
            const mapContainer = document.getElementById('map');
            if (mapContainer) {
                mapContainer.innerHTML = `
                    <div style="display: flex; align-items: center; justify-content: center; height: 100%; background: #f5f5f5; border-radius: 12px;">
                        <p style="color: #666; text-align: center;">
                            🗺️ Interactive map will load here<br>
                            <small>Map initialization in progress...</small>
                        </p>
                    </div>
                `;
            }
        }
    }
    
    /**
     * Add sample beach cleanup locations to map
     */
    addSampleLocations() {
        const sampleEvents = [
            {
                id: 1,
                name: 'Santa Monica Beach Cleanup',
                coords: [34.0195, -118.4912],
                date: '2025-12-07',
                participants: 15,
                status: 'open'
            },
            {
                id: 2,
                name: 'Venice Beach Community Clean',
                coords: [33.9850, -118.4695],
                date: '2025-12-08',
                participants: 23,
                status: 'open'
            },
            {
                id: 3,
                name: 'Malibu Shores Cleanup',
                coords: [34.0259, -118.7798],
                date: '2025-12-09',
                participants: 8,
                status: 'open'
            }
        ];
        
        sampleEvents.forEach(event => {
            const marker = L.marker(event.coords).addTo(this.map);
            
            const popupContent = `
                <div style="text-align: center; padding: 8px;">
                    <h4 style="margin: 0 0 8px 0; color: #1E88E5;">${event.name}</h4>
                    <p style="margin: 4px 0; font-size: 14px;">📅 ${event.date}</p>
                    <p style="margin: 4px 0; font-size: 14px;">👥 ${event.participants} joined</p>
                    <button onclick="app.joinEvent(${event.id})" 
                            style="background: #1E88E5; color: white; border: none; padding: 8px 16px; 
                                   border-radius: 8px; cursor: pointer; margin-top: 8px;">
                        Join Event
                    </button>
                </div>
            `;
            
            marker.bindPopup(popupContent);
        });
    }
    
    /**
     * Initialize the next cleanup location map
     */
    async initializeNextCleanupMap() {
        try {
            const nextMapContainer = document.getElementById('next-cleanup-map');
            if (!nextMapContainer || typeof L === 'undefined') {
                console.warn('Next cleanup map container or Leaflet not found');
                return;
            }
            
            // Pasir Ris Beach coordinates
            const pasirRisCoords = [1.381497, 103.955574];
            
            // Initialize Leaflet map for next cleanup
            this.nextCleanupMap = L.map('next-cleanup-map').setView(pasirRisCoords, 16);
            
            // Add tile layer
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '© OpenStreetMap contributors',
                maxZoom: 18
            }).addTo(this.nextCleanupMap);
            
            // Create custom icon for next cleanup
            const cleanupIcon = L.divIcon({
                className: 'custom-cleanup-marker',
                html: `
                    <div style="
                        background: linear-gradient(135deg, #FF6B6B, #FF9800);
                        color: white;
                        width: 40px;
                        height: 40px;
                        border-radius: 50% 50% 50% 0;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        font-size: 20px;
                        box-shadow: 0 3px 10px rgba(255, 107, 107, 0.4);
                        border: 3px solid white;
                        transform: rotate(-45deg);
                    ">
                        <span style="transform: rotate(45deg);">🏖️</span>
                    </div>
                `,
                iconSize: [40, 40],
                iconAnchor: [20, 35]
            });
            
            // Add marker for next cleanup
            const cleanupMarker = L.marker(pasirRisCoords, { icon: cleanupIcon })
                .addTo(this.nextCleanupMap);
            
            // Create popup content
            const popupContent = `
                <div style="text-align: center; padding: 12px; min-width: 200px;">
                    <h4 style="margin: 0 0 8px 0; color: #1E88E5; font-size: 16px;">🏖️ Next Cleanup</h4>
                    <p style="margin: 4px 0; font-size: 14px; font-weight: 600;">Pasir Ris Beach</p>
                    <p style="margin: 4px 0; font-size: 12px; color: #666;">Singapore</p>
                    <p style="margin: 8px 0 4px 0; font-size: 12px; color: #888;">
                        📍 ${pasirRisCoords[0]}, ${pasirRisCoords[1]}
                    </p>
                    <button onclick="app.joinNextCleanup()" 
                            style="background: #26C6DA; color: white; border: none; padding: 6px 12px; 
                                   border-radius: 6px; cursor: pointer; font-size: 12px; margin-top: 8px;
                                   transition: background 0.3s;">
                        Join Cleanup 🌊
                    </button>
                </div>
            `;
            
            cleanupMarker.bindPopup(popupContent);
            
            // Open popup by default
            cleanupMarker.openPopup();
            
            // Add some styling to the map
            setTimeout(() => {
                this.nextCleanupMap.invalidateSize();
            }, 100);
            
        } catch (error) {
            console.error('Error initializing next cleanup map:', error);
            // Fallback: show static information
            const nextMapContainer = document.getElementById('next-cleanup-map');
            if (nextMapContainer) {
                nextMapContainer.innerHTML = `
                    <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; background: linear-gradient(135deg, #26C6DA, #1E88E5); color: white; text-align: center; padding: 20px;">
                        <div style="font-size: 48px; margin-bottom: 16px;">🏖️</div>
                        <h4 style="margin: 0 0 8px 0;">Next Cleanup Location</h4>
                        <p style="margin: 4px 0; font-size: 16px; font-weight: 600;">Pasir Ris Beach</p>
                        <p style="margin: 4px 0; font-size: 14px;">Singapore</p>
                        <p style="margin: 8px 0; font-size: 12px; opacity: 0.9;">
                            📍 1.381497, 103.955574
                        </p>
                        <button onclick="app.joinNextCleanup()" 
                                style="background: rgba(255,255,255,0.2); color: white; border: 2px solid white; padding: 8px 16px; 
                                       border-radius: 8px; cursor: pointer; font-size: 14px; margin-top: 12px;
                                       transition: all 0.3s;" 
                                onmouseover="this.style.background='rgba(255,255,255,0.3)'"
                                onmouseout="this.style.background='rgba(255,255,255,0.2)'">
                            Join Cleanup 🌊
                        </button>
                    </div>
                `;
            }
        }
    }
    
    /**
     * Setup map event listeners
     */
    setupMapListeners() {
        if (!this.map) return;
        
        // Map click handler
        this.map.on('click', (e) => {
            console.log('Map clicked at:', e.latlng);
            // Could add functionality to create new cleanup events
        });
        
        // Map filter buttons
        const filterButtons = document.querySelectorAll('.filter-btn');
        filterButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                // Update active filter
                filterButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                // Apply filter
                const filter = btn.dataset.filter;
                this.filterMapEvents(filter);
            });
        });
    }
    
    /**
     * Filter map events based on criteria
     */
    filterMapEvents(filter) {
        console.log(`Filtering events by: ${filter}`);
        // In a real app, this would filter the markers on the map
        this.showToast(`Showing ${filter} events`, 'info');
    }
    
    /**
     * Load and display events
     */
    async loadEvents() {
        try {
            // Simulate API call to load events
            const sampleEvents = [
                {
                    id: 1,
                    title: 'Santa Monica Beach Cleanup',
                    date: '2025-12-07T09:00:00',
                    location: 'Santa Monica Pier, CA',
                    participants: 15,
                    status: 'open',
                    description: 'Join us for a morning beach cleanup at Santa Monica!'
                },
                {
                    id: 2,
                    title: 'Venice Beach Community Clean',
                    date: '2025-12-08T10:00:00',
                    location: 'Venice Beach Boardwalk, CA',
                    participants: 23,
                    status: 'open',
                    description: 'Community-led cleanup event focusing on the Venice area.'
                },
                {
                    id: 3,
                    title: 'Malibu Shores Weekend Cleanup',
                    date: '2025-12-09T08:00:00',
                    location: 'Malibu Beach, CA',
                    participants: 8,
                    status: 'open',
                    description: 'Early morning cleanup with breakfast afterwards!'
                }
            ];
            
            this.events = sampleEvents;
            this.renderEvents(sampleEvents);
            
        } catch (error) {
            console.error('Error loading events:', error);
            this.showToast('Failed to load events', 'error');
        }
    }
    
    /**
     * Render events in the UI
     */
    renderEvents(events) {
        const eventsGrid = document.getElementById('events-grid');
        if (!eventsGrid) return;
        
        // Keep the first sample event card, replace with real data
        const firstCard = eventsGrid.querySelector('.event-card');
        if (firstCard && events.length > 0) {
            // Update the first card with real data
            const firstEvent = events[0];
            this.updateEventCard(firstCard, firstEvent);
        }
        
        // Add additional events if any
        events.slice(1).forEach(event => {
            const eventCard = this.createEventCard(event);
            eventsGrid.appendChild(eventCard);
        });
    }
    
    /**
     * Update an existing event card with new data
     */
    updateEventCard(cardElement, eventData) {
        const title = cardElement.querySelector('.event-title');
        const date = cardElement.querySelector('.event-date time');
        const location = cardElement.querySelector('.event-location');
        const crew = cardElement.querySelector('.crew-count');
        
        if (title) title.textContent = eventData.title;
        if (date) {
            const eventDate = new Date(eventData.date);
            date.textContent = eventDate.toLocaleDateString() + ' • ' + eventDate.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
            date.setAttribute('datetime', eventData.date);
        }
        if (location) location.innerHTML = `<span class="location-icon">📍</span>${eventData.location}`;
        if (crew) crew.textContent = eventData.participants;
    }
    
    /**
     * Create a new event card element
     */
    createEventCard(eventData) {
        const eventDate = new Date(eventData.date);
        const formattedDate = eventDate.toLocaleDateString() + ' • ' + eventDate.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        
        const card = document.createElement('div');
        card.className = 'event-card';
        card.role = 'listitem';
        card.innerHTML = `
            <div class="event-header">
                <h4 class="event-title">${eventData.title}</h4>
                <span class="event-status status-${eventData.status}">${eventData.status}</span>
            </div>
            <div class="event-details">
                <time class="event-date" datetime="${eventData.date}">
                    <span class="date-icon">📅</span>
                    ${formattedDate}
                </time>
                <div class="event-location">
                    <span class="location-icon">📍</span>
                    ${eventData.location}
                </div>
                <div class="event-crew">
                    <span class="crew-icon">👥</span>
                    <span class="crew-count">${eventData.participants}</span> squad members joined
                </div>
            </div>
            <div class="event-actions">
                <button class="btn btn-small btn-primary" onclick="app.joinEvent(${eventData.id})">Join Event</button>
                <button class="btn btn-small btn-outline" onclick="app.shareEvent(${eventData.id})">Share</button>
            </div>
        `;
        
        return card;
    }
    
    /**
     * Initialize social features
     */
    async initializeSocialFeatures() {
        // Simulate loading user crew data
        this.crew = [
            { id: 1, name: 'Alex Ocean', avatar: '🌊', eventsJoined: 12 },
            { id: 2, name: 'Sam Beach', avatar: '🏖️', eventsJoined: 8 },
            { id: 3, name: 'Riley Coral', avatar: '🐠', eventsJoined: 15 }
        ];
        
        this.renderCrewMembers();
    }
    
    /**
     * Render crew members
     */
    renderCrewMembers() {
        const crewContainer = document.getElementById('crew-members');
        if (!crewContainer) return;
        
        const crewHTML = this.crew.map(member => `
            <div class="crew-member" style="display: flex; align-items: center; gap: 12px; padding: 16px; background: white; border-radius: 12px; margin-bottom: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                <div class="member-avatar" style="font-size: 24px;">${member.avatar}</div>
                <div class="member-info">
                    <div class="member-name" style="font-weight: 600; color: #1A237E;">${member.name}</div>
                    <div class="member-stats" style="font-size: 14px; color: #666;">${member.eventsJoined} events joined</div>
                </div>
            </div>
        `).join('');
        
        crewContainer.innerHTML = crewHTML;
    }
    
    /**
     * Setup event listeners for interactive elements
     */
    setupEventListeners() {
        // Hero action buttons
        const findEventsBtn = document.getElementById('find-events-btn');
        const createEventBtn = document.getElementById('create-event-btn');
        const inviteFriendsBtn = document.getElementById('invite-friends-btn');
        const loadMoreBtn = document.getElementById('load-more-events');
        
        if (findEventsBtn) {
            findEventsBtn.addEventListener('click', () => {
                this.handleNavigation('#events');
                this.showToast('Showing nearby beach cleanup events!', 'info');
            });
        }
        
        if (createEventBtn) {
            createEventBtn.addEventListener('click', () => {
                this.showCreateEventModal();
            });
        }
        
        if (inviteFriendsBtn) {
            inviteFriendsBtn.addEventListener('click', () => {
                this.showInviteFriendsModal();
            });
        }
        
        if (loadMoreBtn) {
            loadMoreBtn.addEventListener('click', () => {
                this.loadMoreEvents();
            });
        }
        
        // Modal functionality
        this.setupModalListeners();
        
        // Keyboard navigation
        this.setupKeyboardListeners();
    }
    
    /**
     * Setup modal event listeners
     */
    setupModalListeners() {
        const modalOverlay = document.getElementById('modal-overlay');
        const modalClose = document.querySelector('.modal-close');
        const modalCancel = document.querySelector('.modal-cancel');
        
        // Close modal handlers
        [modalOverlay, modalClose, modalCancel].forEach(element => {
            if (element) {
                element.addEventListener('click', (e) => {
                    if (e.target === element) {
                        this.hideModal();
                    }
                });
            }
        });
        
        // ESC key to close modal
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modalOverlay && modalOverlay.classList.contains('active')) {
                this.hideModal();
            }
        });
    }
    
    /**
     * Setup keyboard navigation listeners
     */
    setupKeyboardListeners() {
        document.addEventListener('keydown', (e) => {
            // Spacebar or Enter on buttons
            if ((e.key === ' ' || e.key === 'Enter') && e.target.classList.contains('btn')) {
                e.preventDefault();
                e.target.click();
            }
        });
    }
    
    /**
     * Initialize Progressive Web App features
     */
    initializePWA() {
        // Service Worker registration
        if ('serviceWorker' in navigator) {
            window.addEventListener('load', () => {
                navigator.serviceWorker.register('/sw.js')
                    .then(registration => {
                        console.log('SW registered: ', registration);
                    })
                    .catch(registrationError => {
                        console.log('SW registration failed: ', registrationError);
                    });
            });
        }
        
        // Install prompt handling
        let deferredPrompt;
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            deferredPrompt = e;
            
            // Show install button or banner
            this.showInstallPrompt(deferredPrompt);
        });
        
        // Track app install
        window.addEventListener('appinstalled', (evt) => {
            console.log('ShoreSquad app was installed');
            this.showToast('ShoreSquad installed successfully! 🌊', 'success');
        });
    }
    
    /**
     * Show install prompt for PWA
     */
    showInstallPrompt(deferredPrompt) {
        // Could add an install button to the UI
        console.log('Install prompt available');
    }
    
    /**
     * Join an event
     */
    joinEvent(eventId) {
        const event = this.events.find(e => e.id === eventId);
        if (event) {
            event.participants += 1;
            this.showToast(`Successfully joined "${event.title}"! 🎉`, 'success');
            
            // Update UI
            this.renderEvents(this.events);
            
            // Update map if needed
            if (this.map) {
                // Refresh map markers with updated participant count
                this.addSampleLocations();
            }
        }
    }
    
    /**
     * Share an event
     */
    shareEvent(eventId) {
        const event = this.events.find(e => e.id === eventId);
        if (event && navigator.share) {
            navigator.share({
                title: `Join me at ${event.title}!`,
                text: `Help clean up our beaches! Join "${event.title}" on ${new Date(event.date).toLocaleDateString()}.`,
                url: window.location.href
            }).then(() => {
                this.showToast('Event shared successfully! 📱', 'success');
            }).catch(err => {
                console.error('Error sharing:', err);
                this.fallbackShare(event);
            });
        } else if (event) {
            this.fallbackShare(event);
        }
    }
    
    /**
     * Fallback share method
     */
    fallbackShare(event) {
        const shareText = `Join me at ${event.title} on ${new Date(event.date).toLocaleDateString()}! Help clean up our beaches 🌊 #ShoreSquad`;
        
        if (navigator.clipboard) {
            navigator.clipboard.writeText(shareText).then(() => {
                this.showToast('Event details copied to clipboard! 📋', 'success');
            });
        } else {
            // Show share modal with options
            this.showShareModal(shareText);
        }
    }
    
    /**
     * Load more events
     */
    loadMoreEvents() {
        // Simulate loading more events
        const additionalEvents = [
            {
                id: 4,
                title: 'Hermosa Beach Morning Clean',
                date: '2025-12-10T07:00:00',
                location: 'Hermosa Beach Pier, CA',
                participants: 12,
                status: 'open',
                description: 'Early morning cleanup followed by coffee!'
            }
        ];
        
        this.events.push(...additionalEvents);
        additionalEvents.forEach(event => {
            const eventCard = this.createEventCard(event);
            document.getElementById('events-grid').appendChild(eventCard);
        });
        
        this.showToast('Loaded more events! 📅', 'info');
    }
    
    /**
     * Show create event modal
     */
    showCreateEventModal() {
        const modal = document.getElementById('event-modal');
        const modalTitle = document.getElementById('modal-title');
        const modalDescription = document.getElementById('modal-description');
        
        if (modal && modalTitle && modalDescription) {
            modalTitle.textContent = 'Create Beach Cleanup Event';
            modalDescription.innerHTML = `
                <form id="create-event-form" style="display: flex; flex-direction: column; gap: 16px;">
                    <div>
                        <label for="event-name" style="display: block; margin-bottom: 4px; font-weight: 500;">Event Name</label>
                        <input type="text" id="event-name" placeholder="e.g., Santa Monica Beach Cleanup" 
                               style="width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 8px;">
                    </div>
                    <div>
                        <label for="event-date" style="display: block; margin-bottom: 4px; font-weight: 500;">Date & Time</label>
                        <input type="datetime-local" id="event-date" 
                               style="width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 8px;">
                    </div>
                    <div>
                        <label for="event-location" style="display: block; margin-bottom: 4px; font-weight: 500;">Location</label>
                        <input type="text" id="event-location" placeholder="Beach name, City, State" 
                               style="width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 8px;">
                    </div>
                    <div>
                        <label for="event-description" style="display: block; margin-bottom: 4px; font-weight: 500;">Description</label>
                        <textarea id="event-description" rows="3" placeholder="Tell people about your cleanup event..." 
                                  style="width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 8px; resize: vertical;"></textarea>
                    </div>
                </form>
            `;
            
            // Update confirm button action
            const confirmBtn = document.querySelector('.modal-confirm');
            if (confirmBtn) {
                confirmBtn.textContent = 'Create Event';
                confirmBtn.onclick = () => this.createEvent();
            }
            
            this.showModal();
        }
    }
    
    /**
     * Show invite friends modal
     */
    showInviteFriendsModal() {
        const modal = document.getElementById('event-modal');
        const modalTitle = document.getElementById('modal-title');
        const modalDescription = document.getElementById('modal-description');
        
        if (modal && modalTitle && modalDescription) {
            modalTitle.textContent = 'Invite Friends to ShoreSquad';
            modalDescription.innerHTML = `
                <div style="text-align: center; padding: 20px;">
                    <div style="font-size: 48px; margin-bottom: 16px;">🌊</div>
                    <p style="margin-bottom: 24px;">Share ShoreSquad with your friends and grow your cleanup crew!</p>
                    
                    <div style="display: flex; gap: 12px; justify-content: center; flex-wrap: wrap;">
                        <button onclick="app.shareApp('sms')" class="btn btn-outline">
                            📱 Text Message
                        </button>
                        <button onclick="app.shareApp('email')" class="btn btn-outline">
                            📧 Email
                        </button>
                        <button onclick="app.shareApp('social')" class="btn btn-outline">
                            📲 Social Media
                        </button>
                    </div>
                    
                    <div style="margin-top: 24px; padding: 16px; background: #f5f5f5; border-radius: 8px;">
                        <small style="color: #666;">
                            "Hey! I'm using ShoreSquad to find beach cleanup events. Join me in making our beaches cleaner! 🌊"
                        </small>
                    </div>
                </div>
            `;
            
            // Update confirm button
            const confirmBtn = document.querySelector('.modal-confirm');
            if (confirmBtn) {
                confirmBtn.style.display = 'none';
            }
            
            this.showModal();
        }
    }
    
    /**
     * Create a new event
     */
    createEvent() {
        const form = document.getElementById('create-event-form');
        if (form) {
            const formData = new FormData(form);
            const eventData = {
                id: this.events.length + 1,
                title: document.getElementById('event-name').value,
                date: document.getElementById('event-date').value,
                location: document.getElementById('event-location').value,
                description: document.getElementById('event-description').value,
                participants: 1, // Creator joins automatically
                status: 'open'
            };
            
            if (eventData.title && eventData.date && eventData.location) {
                this.events.unshift(eventData); // Add to beginning of array
                this.renderEvents(this.events);
                this.hideModal();
                this.showToast('Event created successfully! 🎉', 'success');
            } else {
                this.showToast('Please fill in all required fields', 'error');
            }
        }
    }
    
    /**
     * Share the app
     */
    shareApp(method) {
        const shareText = "Hey! I'm using ShoreSquad to find beach cleanup events. Join me in making our beaches cleaner! 🌊 Download it here: " + window.location.origin;
        
        switch (method) {
            case 'sms':
                window.open(`sms:?body=${encodeURIComponent(shareText)}`);
                break;
            case 'email':
                window.open(`mailto:?subject=Join me on ShoreSquad!&body=${encodeURIComponent(shareText)}`);
                break;
            case 'social':
                if (navigator.share) {
                    navigator.share({
                        title: 'ShoreSquad - Beach Cleanup App',
                        text: shareText,
                        url: window.location.origin
                    });
                } else {
                    // Copy to clipboard
                    navigator.clipboard.writeText(shareText).then(() => {
                        this.showToast('Share link copied to clipboard! 📋', 'success');
                    });
                }
                break;
        }
        
        this.hideModal();
        this.showToast('Thanks for sharing ShoreSquad! 🌊', 'success');
    }
    
    /**
     * Join the next cleanup event at Pasir Ris
     */
    joinNextCleanup() {
        const pasirRisEvent = {
            id: 'pasir-ris-next',
            title: 'Pasir Ris Beach Cleanup',
            location: 'Pasir Ris Beach, Singapore',
            coordinates: [1.381497, 103.955574],
            date: 'Next Event',
            description: 'Join us for the next beach cleanup at Pasir Ris!'
        };
        
        this.showModal();
        const modalTitle = document.getElementById('modal-title');
        const modalDescription = document.getElementById('modal-description');
        
        if (modalTitle && modalDescription) {
            modalTitle.textContent = 'Join Pasir Ris Beach Cleanup';
            modalDescription.innerHTML = `
                <div style="text-align: center; padding: 20px;">
                    <div style="font-size: 48px; margin-bottom: 16px;">🏖️</div>
                    <h4 style="color: var(--primary-blue); margin-bottom: 16px;">Pasir Ris Beach Cleanup</h4>
                    <p style="margin-bottom: 16px;">
                        📍 <strong>Location:</strong> Pasir Ris Beach, Singapore<br>
                        🗺️ <strong>Coordinates:</strong> 1.381497, 103.955574<br>
                        🌊 <strong>Focus:</strong> Beach and coastal cleanup
                    </p>
                    <div style="background: #f5f5f5; padding: 16px; border-radius: 8px; margin: 16px 0;">
                        <p style="margin: 0; font-size: 14px; color: #666;">
                            Help us keep Pasir Ris Beach clean! Bring gloves, water, and your enthusiasm for environmental action.
                        </p>
                    </div>
                    <p style="font-size: 14px; color: var(--text-secondary);">
                        🎒 <em>Cleanup supplies will be provided</em><br>
                        🚗 <em>Parking available nearby</em><br>
                        🚇 <em>Accessible by MRT</em>
                    </p>
                </div>
            `;
            
            // Update confirm button
            const confirmBtn = document.querySelector('.modal-confirm');
            if (confirmBtn) {
                confirmBtn.textContent = 'Count Me In!';
                confirmBtn.onclick = () => {
                    this.hideModal();
                    this.showToast('Successfully registered for Pasir Ris Beach Cleanup! 🌊', 'success');
                };
            }
        }
    }
    
    /**
     * Show modal
     */
    showModal() {
        const modalOverlay = document.getElementById('modal-overlay');
        if (modalOverlay) {
            modalOverlay.classList.add('active');
            modalOverlay.setAttribute('aria-hidden', 'false');
            
            // Focus management
            const modal = modalOverlay.querySelector('.modal');
            if (modal) {
                modal.focus();
            }
        }
    }
    
    /**
     * Hide modal
     */
    hideModal() {
        const modalOverlay = document.getElementById('modal-overlay');
        if (modalOverlay) {
            modalOverlay.classList.remove('active');
            modalOverlay.setAttribute('aria-hidden', 'true');
            
            // Reset confirm button
            const confirmBtn = document.querySelector('.modal-confirm');
            if (confirmBtn) {
                confirmBtn.style.display = 'inline-flex';
                confirmBtn.onclick = null;
                confirmBtn.textContent = 'Confirm';
            }
        }
    }
    
    /**
     * Show loading overlay
     */
    showLoading(show = true) {
        const loadingOverlay = document.getElementById('loading-overlay');
        if (loadingOverlay) {
            if (show) {
                loadingOverlay.classList.add('active');
                loadingOverlay.setAttribute('aria-hidden', 'false');
            } else {
                loadingOverlay.classList.remove('active');
                loadingOverlay.setAttribute('aria-hidden', 'true');
            }
        }
    }
    
    /**
     * Show toast notification
     */
    showToast(message, type = 'info', duration = 4000) {
        const toastContainer = document.getElementById('toast-container');
        if (!toastContainer) return;
        
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <div style="display: flex; align-items: center; gap: 8px;">
                <span style="font-size: 18px;">
                    ${type === 'success' ? '✅' : type === 'error' ? '❌' : type === 'warning' ? '⚠️' : 'ℹ️'}
                </span>
                <span>${message}</span>
            </div>
        `;
        
        toastContainer.appendChild(toast);
        
        // Trigger animation
        setTimeout(() => toast.classList.add('show'), 10);
        
        // Auto remove
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.parentNode.removeChild(toast);
                }
            }, 300);
        }, duration);
    }
}

// Initialize the app
window.app = new ShoreSquad();