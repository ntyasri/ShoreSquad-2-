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
        this.events = [];
        this.crew = [];
        this.weatherData = null;
        
        // Configuration
        this.config = {
            weatherApiKey: 'your-openweather-api-key', // Replace with actual API key
            mapboxToken: 'your-mapbox-token', // Replace with actual Mapbox token
            defaultCenter: [34.0522, -118.2437], // Los Angeles coordinates
            defaultZoom: 10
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
     * Initialize weather functionality
     */
    async initializeWeather() {
        try {
            const position = await this.getCurrentPosition();
            const { latitude, longitude } = position.coords;
            
            await this.fetchWeather(latitude, longitude);
            
            // Update weather every 15 minutes
            setInterval(() => {
                this.fetchWeather(latitude, longitude);
            }, 15 * 60 * 1000);
            
        } catch (error) {
            console.warn('Weather initialization failed:', error);
            this.updateWeatherDisplay({
                location: 'Location unavailable',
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
     * Fetch weather data from API
     */
    async fetchWeather(lat, lon) {
        try {
            // Note: In production, use your actual OpenWeather API key
            // For demo purposes, we'll simulate weather data
            const simulatedWeather = {
                location: 'Santa Monica, CA',
                temperature: Math.round(18 + Math.random() * 10), // 18-28°C
                description: ['sunny', 'partly cloudy', 'cloudy', 'clear'][Math.floor(Math.random() * 4)],
                windSpeed: Math.round(5 + Math.random() * 10), // 5-15 mph
                humidity: Math.round(40 + Math.random() * 40) // 40-80%
            };
            
            this.weatherData = simulatedWeather;
            this.updateWeatherDisplay(simulatedWeather);
            
            // In production, use this API call:
            /*
            const response = await fetch(
                `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${this.config.weatherApiKey}&units=metric`
            );
            const data = await response.json();
            
            const weatherData = {
                location: `${data.name}, ${data.sys.country}`,
                temperature: Math.round(data.main.temp),
                description: data.weather[0].description,
                windSpeed: Math.round(data.wind.speed * 2.237), // m/s to mph
                humidity: data.main.humidity
            };
            
            this.weatherData = weatherData;
            this.updateWeatherDisplay(weatherData);
            */
            
        } catch (error) {
            console.error('Error fetching weather:', error);
            throw error;
        }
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