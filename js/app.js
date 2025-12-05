/**
 * ShoreSquad Web App - Enhanced Version
 * Main JavaScript file for beach cleanup coordination app
 * Features: Weather tracking, map integration, event management, social features, animations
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
        this.isLoading = true;
        this.animations = {
            counters: false,
            fab: false
        };
        
        // Configuration
        this.config = {
            neaApiBaseUrl: 'https://api.data.gov.sg/v1', // Singapore NEA API
            defaultCenter: [1.3521, 103.8198], // Singapore coordinates
            defaultZoom: 11,
            loadingDuration: 2500
        };
        
        // Bind methods
        this.init = this.init.bind(this);
        this.handleNavigation = this.handleNavigation.bind(this);
        this.initializeWeather = this.initializeWeather.bind(this);
        this.initializeMap = this.initializeMap.bind(this);
        this.loadEvents = this.loadEvents.bind(this);
        this.initializeAnimations = this.initializeAnimations.bind(this);
        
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
            // Show loading screen
            this.showLoadingScreen();
            
            // Initialize core components
            await Promise.all([
                this.initializeNavigation(),
                this.initializeWeather(),
                this.initializeMap(),
                this.initializeNextCleanupMap(),
                this.loadEvents(),
                this.initializeSocialFeatures(),
                this.initializeAnimations()
            ]);
            
            // Setup event listeners
            this.setupEventListeners();
            this.setupFAB();
            this.setupEnhancedInteractions();
            
            // Initialize Progressive Web App features
            this.initializePWA();
            
            // Hide loading screen
            setTimeout(() => {
                this.hideLoadingScreen();
                this.startCounterAnimations();
            }, this.config.loadingDuration);
            
            console.log('✅ ShoreSquad app initialized successfully!');
            
        } catch (error) {
            console.error('❌ Error initializing ShoreSquad app:', error);
            this.showToast('Failed to initialize app. Please refresh the page.', 'error');
            this.hideLoadingScreen();
        }
    }
    
    /**
     * Show loading screen with animations
     */
    showLoadingScreen() {
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            loadingScreen.style.display = 'flex';
            // Animate waves
            this.animateLoadingWaves();
        }
    }
    
    /**
     * Hide loading screen
     */
    hideLoadingScreen() {
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            loadingScreen.classList.add('hidden');
            setTimeout(() => {
                loadingScreen.style.display = 'none';
                this.isLoading = false;
            }, 500);
        }
    }
    
    /**
     * Animate loading waves
     */
    animateLoadingWaves() {
        const waves = document.querySelectorAll('.wave');
        waves.forEach((wave, index) => {
            wave.style.animationDelay = `${index * 0.3}s`;
        });
    }
    
    /**
     * Initialize animations and scroll effects
     */
    async initializeAnimations() {
        // Initialize GSAP animations
        if (typeof gsap !== 'undefined') {
            this.setupGSAPAnimations();
        }
        
        // Setup scroll-triggered animations
        this.setupScrollAnimations();
        
        // Initialize particle effects
        this.initializeParticles();
    }
    
    /**
     * Setup GSAP animations
     */
    setupGSAPAnimations() {
        // Animate navigation on scroll
        const header = document.querySelector('.header');
        
        gsap.registerPlugin(ScrollTrigger);
        
        gsap.to(header, {
            scrollTrigger: {
                trigger: ".hero",
                start: "bottom 90%",
                end: "bottom 10%",
                scrub: 1
            },
            backgroundColor: "rgba(255, 255, 255, 0.95)",
            backdropFilter: "blur(20px)",
            boxShadow: "0 8px 32px rgba(0, 0, 0, 0.1)"
        });
        
        // Animate elements on scroll
        gsap.utils.toArray('.event-card').forEach((card, index) => {
            gsap.fromTo(card, 
                {
                    opacity: 0,
                    y: 50,
                    scale: 0.95
                },
                {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    duration: 0.6,
                    delay: index * 0.1,
                    scrollTrigger: {
                        trigger: card,
                        start: "top 85%",
                        end: "bottom 15%",
                        toggleActions: "play none none reverse"
                    }
                }
            );
        });
    }
    
    /**
     * Setup scroll animations
     */
    setupScrollAnimations() {
        const observerOptions = {
            root: null,
            rootMargin: '0px',
            threshold: 0.1
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-in');
                    
                    // Trigger counter animations
                    if (entry.target.classList.contains('hero-stats') && !this.animations.counters) {
                        this.startCounterAnimations();
                        this.animations.counters = true;
                    }
                }
            });
        }, observerOptions);
        
        // Observe elements
        document.querySelectorAll('[data-animate]').forEach(el => observer.observe(el));
        document.querySelectorAll('.hero-stats').forEach(el => observer.observe(el));
    }
    
    /**
     * Start counter animations
     */
    startCounterAnimations() {
        const counters = document.querySelectorAll('[data-count]');
        
        counters.forEach(counter => {
            const target = parseInt(counter.getAttribute('data-count'));
            const duration = 2000;
            const increment = target / (duration / 16);
            let current = 0;
            
            const timer = setInterval(() => {
                current += increment;
                if (current >= target) {
                    current = target;
                    clearInterval(timer);
                }
                counter.textContent = Math.floor(current).toLocaleString();
            }, 16);
        });
    }
    
    /**
     * Initialize particle effects
     */
    initializeParticles() {
        if (typeof THREE === 'undefined') return;
        
        // Create floating particles in hero section
        const heroSection = document.querySelector('.hero');
        if (!heroSection) return;
        
        const canvas = document.createElement('canvas');
        canvas.style.position = 'absolute';
        canvas.style.top = '0';
        canvas.style.left = '0';
        canvas.style.width = '100%';
        canvas.style.height = '100%';
        canvas.style.pointerEvents = 'none';
        canvas.style.opacity = '0.6';
        
        heroSection.appendChild(canvas);
        
        // Setup Three.js scene for particles
        this.setupParticleSystem(canvas);
    }
    
    /**
     * Setup particle system with Three.js
     */
    setupParticleSystem(canvas) {
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        const renderer = new THREE.WebGLRenderer({ canvas, alpha: true });
        
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setClearColor(0x000000, 0);
        
        // Create particles
        const particlesGeometry = new THREE.BufferGeometry();
        const particlesCnt = 100;
        
        const posArray = new Float32Array(particlesCnt * 3);
        
        for (let i = 0; i < particlesCnt * 3; i++) {
            posArray[i] = (Math.random() - 0.5) * 10;
        }
        
        particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
        
        const particlesMaterial = new THREE.PointsMaterial({
            size: 0.02,
            color: 0x26C6DA,
            transparent: true,
            opacity: 0.8
        });
        
        const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
        scene.add(particlesMesh);
        
        camera.position.z = 3;
        
        // Animation loop
        const animate = () => {
            requestAnimationFrame(animate);
            
            particlesMesh.rotation.x += 0.001;
            particlesMesh.rotation.y += 0.002;
            
            renderer.render(scene, camera);
        };
        
        animate();
        
        // Handle resize
        window.addEventListener('resize', () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }
    
    /**
     * Setup Floating Action Button
     */
    setupFAB() {
        const fab = document.getElementById('main-fab');
        const fabMenu = document.getElementById('fab-menu');
        
        if (!fab || !fabMenu) return;
        
        fab.addEventListener('click', () => {
            fabMenu.classList.toggle('active');
            fab.style.transform = fabMenu.classList.contains('active') 
                ? 'rotate(45deg) scale(1.1)' 
                : 'rotate(0deg) scale(1)';
        });
        
        // FAB menu actions
        document.querySelectorAll('.fab-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const action = e.currentTarget.getAttribute('data-action');
                this.handleFABAction(action);
                
                // Close menu
                fabMenu.classList.remove('active');
                fab.style.transform = 'rotate(0deg) scale(1)';
            });
        });
        
        // Close FAB menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!fab.contains(e.target) && !fabMenu.contains(e.target)) {
                fabMenu.classList.remove('active');
                fab.style.transform = 'rotate(0deg) scale(1)';
            }
        });
    }
    
    /**
     * Handle FAB actions
     */
    handleFABAction(action) {
        switch (action) {
            case 'emergency':
                this.showEmergencyModal();
                break;
            case 'camera':
                this.openCamera();
                break;
            case 'location':
                this.shareCurrentLocation();
                break;
            case 'report':
                this.showReportModal();
                break;
            default:
                console.log('Unknown FAB action:', action);
        }
    }
    
    /**
     * Setup enhanced interactions
     */
    setupEnhancedInteractions() {
        // Add ripple effect to buttons
        this.addRippleEffects();
        
        // Setup smooth scrolling
        this.setupSmoothScrolling();
        
        // Setup advanced weather interactions
        this.setupWeatherInteractions();
        
        // Setup keyboard shortcuts
        this.setupKeyboardShortcuts();
    }
    
    /**
     * Add ripple effects to buttons
     */
    addRippleEffects() {
        document.querySelectorAll('.btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const ripple = button.querySelector('.btn-ripple');
                if (ripple) {
                    ripple.style.width = '0';
                    ripple.style.height = '0';
                    
                    setTimeout(() => {
                        const rect = button.getBoundingClientRect();
                        const size = Math.max(rect.width, rect.height);
                        const x = e.clientX - rect.left - size / 2;
                        const y = e.clientY - rect.top - size / 2;
                        
                        ripple.style.left = x + 'px';
                        ripple.style.top = y + 'px';
                        ripple.style.width = size + 'px';
                        ripple.style.height = size + 'px';
                    }, 10);
                }
            });
        });
    }
    
    /**
     * Setup smooth scrolling
     */
    setupSmoothScrolling() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
    }
    
    /**
     * Setup weather interactions
     */
    setupWeatherInteractions() {
        const refreshBtn = document.getElementById('weather-refresh');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => {
                refreshBtn.style.animation = 'none';
                refreshBtn.offsetHeight; // Trigger reflow
                refreshBtn.style.animation = 'rotate 1s ease-in-out';
                
                this.fetchNEAWeather();
                this.showToast('Weather updated! 🌤️', 'success');
            });
        }
    }
    
    /**
     * Setup keyboard shortcuts
     */
    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                switch (e.key) {
                    case 'k':
                        e.preventDefault();
                        this.focusSearch();
                        break;
                    case 'n':
                        e.preventDefault();
                        this.showCreateEventModal();
                        break;
                    case 'm':
                        e.preventDefault();
                        this.handleNavigation('#map');
                        break;
                }
            }
            
            if (e.key === 'Escape') {
                this.closeAllModals();
            }
        });
    }
    
    /**
     * Focus search functionality
     */
    focusSearch() {
        // Implementation for search focus
        this.showToast('Search shortcut activated! 🔍', 'info');
    }
    
    /**
     * Close all modals
     */
    closeAllModals() {
        this.hideModal();
        const fabMenu = document.getElementById('fab-menu');
        if (fabMenu) {
            fabMenu.classList.remove('active');
            const fab = document.getElementById('main-fab');
            if (fab) fab.style.transform = 'rotate(0deg) scale(1)';
        }
    }
    
    /**
     * Show emergency modal
     */
    showEmergencyModal() {
        this.showModal();
        const modalTitle = document.getElementById('modal-title');
        const modalDescription = document.getElementById('modal-description');
        
        if (modalTitle && modalDescription) {
            modalTitle.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Emergency Contacts';
            modalDescription.innerHTML = `
                <div style="text-align: center; padding: 20px;">
                    <div style="color: #FF6B6B; font-size: 48px; margin-bottom: 20px;">🚨</div>
                    <h4 style="color: #FF6B6B; margin-bottom: 20px;">Emergency Hotlines</h4>
                    
                    <div style="display: grid; gap: 16px; margin-bottom: 24px;">
                        <div style="display: flex; justify-content: space-between; padding: 12px; background: #f5f5f5; border-radius: 8px;">
                            <span><strong>🚓 Police:</strong></span>
                            <a href="tel:999" style="color: #1E88E5; font-weight: 600;">999</a>
                        </div>
                        <div style="display: flex; justify-content: space-between; padding: 12px; background: #f5f5f5; border-radius: 8px;">
                            <span><strong>🚑 Ambulance:</strong></span>
                            <a href="tel:995" style="color: #1E88E5; font-weight: 600;">995</a>
                        </div>
                        <div style="display: flex; justify-content: space-between; padding: 12px; background: #f5f5f5; border-radius: 8px;">
                            <span><strong>🔥 Fire:</strong></span>
                            <a href="tel:995" style="color: #1E88E5; font-weight: 600;">995</a>
                        </div>
                        <div style="display: flex; justify-content: space-between; padding: 12px; background: #f5f5f5; border-radius: 8px;">
                            <span><strong>🌊 Coast Guard:</strong></span>
                            <a href="tel:6325-2493" style="color: #1E88E5; font-weight: 600;">6325-2493</a>
                        </div>
                    </div>
                    
                    <p style="font-size: 14px; color: #666; margin-bottom: 16px;">
                        <strong>Your current location will be shared when calling emergency services.</strong>
                    </p>
                    
                    <div style="background: #E3F2FD; padding: 16px; border-radius: 8px; border-left: 4px solid #1E88E5;">
                        <p style="margin: 0; font-size: 14px; color: #1565C0;">
                            💡 <strong>Tip:</strong> Save this page for offline access to emergency contacts.
                        </p>
                    </div>
                </div>
            `;
            
            const confirmBtn = document.querySelector('.modal-confirm');
            if (confirmBtn) {
                confirmBtn.textContent = 'Got It';
                confirmBtn.onclick = () => this.hideModal();
            }
        }
    }
    
    /**
     * Open camera for cleanup documentation
     */
    async openCamera() {
        try {
            if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
                const stream = await navigator.mediaDevices.getUserMedia({ video: true });
                this.showCameraModal(stream);
            } else {
                this.showToast('Camera not supported on this device', 'error');
            }
        } catch (error) {
            console.error('Error accessing camera:', error);
            this.showToast('Camera access denied', 'error');
        }
    }
    
    /**
     * Show camera modal
     */
    showCameraModal(stream) {
        this.showModal();
        const modalTitle = document.getElementById('modal-title');
        const modalDescription = document.getElementById('modal-description');
        
        if (modalTitle && modalDescription) {
            modalTitle.innerHTML = '<i class="fas fa-camera"></i> Cleanup Documentation';
            modalDescription.innerHTML = `
                <div style="text-align: center;">
                    <video id="camera-preview" width="100%" height="300" autoplay muted style="border-radius: 12px; background: #000;"></video>
                    <div style="margin-top: 16px; display: flex; gap: 12px; justify-content: center;">
                        <button id="capture-btn" class="btn btn-primary">
                            <i class="fas fa-camera"></i> Capture
                        </button>
                        <button id="cancel-camera" class="btn btn-outline">
                            <i class="fas fa-times"></i> Cancel
                        </button>
                    </div>
                    <p style="font-size: 14px; color: #666; margin-top: 16px;">
                        📸 Take photos to document your cleanup progress!
                    </p>
                </div>
            `;
            
            const video = document.getElementById('camera-preview');
            if (video) {
                video.srcObject = stream;
            }
            
            // Setup camera controls
            document.getElementById('capture-btn')?.addEventListener('click', () => {
                this.capturePhoto(video);
            });
            
            document.getElementById('cancel-camera')?.addEventListener('click', () => {
                stream.getTracks().forEach(track => track.stop());
                this.hideModal();
            });
        }
    }
    
    /**
     * Capture photo from camera
     */
    capturePhoto(video) {
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(video, 0, 0);
        
        // Convert to blob and save
        canvas.toBlob(blob => {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `cleanup-${new Date().toISOString().slice(0, 19)}.jpg`;
            a.click();
            
            this.showToast('Photo captured and saved! 📸', 'success');
        }, 'image/jpeg', 0.9);
        
        // Stop camera and close modal
        video.srcObject.getTracks().forEach(track => track.stop());
        this.hideModal();
    }
    
    /**
     * Share current location
     */
    shareCurrentLocation() {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;
                    const locationUrl = `https://www.google.com/maps?q=${latitude},${longitude}`;
                    
                    if (navigator.share) {
                        navigator.share({
                            title: 'My Current Location - ShoreSquad',
                            text: 'Join me for beach cleanup!',
                            url: locationUrl
                        });
                    } else {
                        // Fallback to copy to clipboard
                        navigator.clipboard.writeText(locationUrl).then(() => {
                            this.showToast('Location copied to clipboard! 📍', 'success');
                        });
                    }
                },
                () => {
                    this.showToast('Unable to get your location', 'error');
                }
            );
        } else {
            this.showToast('Geolocation not supported', 'error');
        }
    }
    
    /**
     * Show report modal
     */
    showReportModal() {
        this.showModal();
        const modalTitle = document.getElementById('modal-title');
        const modalDescription = document.getElementById('modal-description');
        
        if (modalTitle && modalDescription) {
            modalTitle.innerHTML = '<i class="fas fa-flag"></i> Report an Issue';
            modalDescription.innerHTML = `
                <form id="report-form" style="display: flex; flex-direction: column; gap: 16px;">
                    <div>
                        <label for="report-type" style="display: block; margin-bottom: 8px; font-weight: 600;">Issue Type</label>
                        <select id="report-type" style="width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 8px;">
                            <option value="">Select an issue type</option>
                            <option value="pollution">🗑️ Ocean Pollution</option>
                            <option value="wildlife">🐢 Wildlife in Distress</option>
                            <option value="hazard">⚠️ Safety Hazard</option>
                            <option value="illegal">🚫 Illegal Dumping</option>
                            <option value="other">📝 Other</option>
                        </select>
                    </div>
                    <div>
                        <label for="report-location" style="display: block; margin-bottom: 8px; font-weight: 600;">Location</label>
                        <input type="text" id="report-location" placeholder="Describe the location" 
                               style="width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 8px;">
                    </div>
                    <div>
                        <label for="report-description" style="display: block; margin-bottom: 8px; font-weight: 600;">Description</label>
                        <textarea id="report-description" rows="4" placeholder="Describe the issue in detail..." 
                                  style="width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 8px; resize: vertical;"></textarea>
                    </div>
                    <div style="background: #FFF3E0; padding: 16px; border-radius: 8px; border-left: 4px solid #FF9800;">
                        <p style="margin: 0; font-size: 14px; color: #E65100;">
                            ⚡ <strong>Emergency?</strong> For urgent situations, use the emergency contacts in the FAB menu.
                        </p>
                    </div>
                </form>
            `;
            
            const confirmBtn = document.querySelector('.modal-confirm');
            if (confirmBtn) {
                confirmBtn.textContent = 'Submit Report';
                confirmBtn.onclick = () => this.submitReport();
            }
        }
    }
    
    /**
     * Submit report
     */
    submitReport() {
        const form = document.getElementById('report-form');
        const type = document.getElementById('report-type')?.value;
        const location = document.getElementById('report-location')?.value;
        const description = document.getElementById('report-description')?.value;
        
        if (!type || !location || !description) {
            this.showToast('Please fill in all fields', 'error');
            return;
        }
        
        // Simulate report submission
        this.hideModal();
        this.showToast('Report submitted successfully! 📝', 'success');
        
        // In a real app, this would send the report to a server
        console.log('Report submitted:', { type, location, description });
    }
    
    /**
     * Initialize navigation system
     */
    async initializeNavigation() {
        const navButtons = document.querySelectorAll('.nav-btn');
        
        navButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const target = btn.getAttribute('href');
                this.handleNavigation(target);
            });
        });
        
        // Mobile menu toggle
        const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
        const mobileMenu = document.querySelector('.mobile-menu');
        
        if (mobileMenuBtn && mobileMenu) {
            mobileMenuBtn.addEventListener('click', () => {
                mobileMenu.classList.toggle('active');
                mobileMenuBtn.querySelector('.hamburger').classList.toggle('active');
            });
        }
        
        // Close mobile menu when clicking outside
        document.addEventListener('click', (e) => {
            if (mobileMenu && !mobileMenu.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
                mobileMenu.classList.remove('active');
                mobileMenuBtn?.querySelector('.hamburger')?.classList.remove('active');
            }
        });
        
        // Add scroll spy for navigation highlighting
        this.setupScrollSpy();
    }
    
    /**
     * Setup scroll spy for navigation
     */
    setupScrollSpy() {
        const sections = document.querySelectorAll('section[id]');
        const navLinks = document.querySelectorAll('.nav-btn');
        
        window.addEventListener('scroll', () => {
            let current = '';
            sections.forEach(section => {
                const sectionTop = section.offsetTop - 100;
                if (pageYOffset >= sectionTop) {
                    current = section.getAttribute('id');
                }
            });
            
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${current}`) {
                    link.classList.add('active');
                }
            });
        });
    }
    
    /**
     * Handle navigation between sections
     */
    handleNavigation(target) {
        // Remove active state from all sections
        document.querySelectorAll('.page-section').forEach(section => {
            section.classList.remove('active');
        });
        
        // Show target section
        const targetSection = document.querySelector(target);
        if (targetSection) {
            targetSection.classList.add('active');
            
            // Update URL without triggering page reload
            if (history.pushState) {
                history.pushState(null, null, target);
            }
            
            // Trigger AOS refresh for animations
            if (typeof AOS !== 'undefined') {
                AOS.refresh();
            }
        }
        
        // Update navigation state
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        const activeBtn = document.querySelector(`[href="${target}"]`);
        if (activeBtn) {
            activeBtn.classList.add('active');
        }
    }
    
    /**
     * Initialize weather functionality with NEA API
     */
    async initializeWeather() {
        console.log('🌤️ Initializing weather system...');
        
        try {
            // Show initial loading state in weather widget
            this.showWeatherLoading();
            
            // Fetch weather data
            await this.fetchNEAWeather();
            
            // Set up weather refresh interval (every 30 minutes)
            setInterval(() => {
                console.log('🔄 Auto-refreshing weather data...');
                this.fetchNEAWeather();
            }, 30 * 60 * 1000);
            
            console.log('✅ Weather system initialized successfully');
            
        } catch (error) {
            console.error('❌ Weather initialization error:', error);
            this.showFallbackWeather();
        }
    }
    
    /**
     * Show loading state in weather widget
     */
    showWeatherLoading() {
        const elements = [
            { id: 'weather-location', value: '📍 Detecting location...', isHTML: true },
            { id: 'weather-temp', value: '--°', isHTML: false },
            { id: 'weather-desc', value: 'Loading weather...', isHTML: false },
            { id: 'weather-icon', value: '⏳', isHTML: true },
            { id: 'wind-speed', value: '--', isHTML: false },
            { id: 'humidity', value: '--%', isHTML: false }
        ];
        
        elements.forEach(({ id, value, isHTML }) => {
            const element = document.getElementById(id);
            if (element) {
                if (isHTML) {
                    element.innerHTML = value;
                } else {
                    element.textContent = value;
                }
            }
        });
        
        // Show loading state in quality indicator
        const qualityElement = document.getElementById('cleanup-quality');
        if (qualityElement) {
            qualityElement.innerHTML = '⏳ <span>Checking conditions...</span>';
            qualityElement.className = 'quality-indicator';
        }
    }
    
    /**
     * Fetch weather data from Singapore NEA API
     */
    async fetchNEAWeather() {
        console.log('🌐 Fetching NEA weather data...');
        
        try {
            const now = new Date();
            const dateTime = now.toISOString();
            const apiUrl = `${this.config.neaApiBaseUrl}/environment/2-hour-weather-forecast?date_time=${dateTime}`;
            
            console.log('📡 NEA API URL:', apiUrl);
            
            // Fetch current weather data with timeout
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
            
            const weatherResponse = await fetch(apiUrl, {
                signal: controller.signal,
                headers: {
                    'Accept': 'application/json',
                    'User-Agent': 'ShoreSquad/1.0 (Beach Cleanup App)'
                }
            });
            
            clearTimeout(timeoutId);
            
            console.log('📊 Weather API Response Status:', weatherResponse.status);
            
            if (!weatherResponse.ok) {
                throw new Error(`Weather API error: ${weatherResponse.status} - ${weatherResponse.statusText}`);
            }
            
            const weatherData = await weatherResponse.json();
            console.log('✅ Weather data received:', weatherData);
            
            // Process weather data
            this.processNEAWeatherData(weatherData);
            
            // Fetch additional environmental data (non-blocking)
            this.fetchAdditionalEnvironmentalData(dateTime).catch(error => {
                console.log('ℹ️ Additional environmental data not available:', error.message);
            });
            
        } catch (error) {
            console.error('❌ Error fetching NEA weather:', error);
            
            if (error.name === 'AbortError') {
                console.log('⏱️ Weather API request timed out');
                this.showToast('Weather update timed out. Using cached data.', 'warning');
            } else if (error.message.includes('CORS')) {
                console.log('🚫 CORS error - API may not allow browser requests');
                this.showToast('Weather service temporarily unavailable. Showing estimated conditions.', 'info');
            } else {
                this.showToast('Weather update failed. Using estimated conditions.', 'warning');
            }
            
            // Always show fallback data so users have something to see
            this.showFallbackWeather();
        }
    }
    
    /**
     * Process NEA weather data
     */
    processNEAWeatherData(data) {
        if (!data || !data.items || data.items.length === 0) {
            this.showFallbackWeather();
            return;
        }
        
        const latestData = data.items[0];
        const forecasts = latestData.forecasts;
        
        // Find forecast for Pasir Ris area (closest to our beach location)
        const pasirRisForecast = forecasts.find(f => 
            f.area === 'Pasir Ris' || 
            f.area === 'Changi' || 
            f.area === 'Tampines'
        ) || forecasts[0];
        
        if (pasirRisForecast) {
            this.updateWeatherDisplay({
                condition: pasirRisForecast.forecast,
                area: pasirRisForecast.area,
                timestamp: latestData.timestamp,
                validPeriod: latestData.valid_period
            });
        }
    }
    
    /**
     * Fetch additional environmental data (air quality, UV index, etc.)
     */
    async fetchAdditionalEnvironmentalData(dateTime) {
        try {
            // Fetch PSI (air quality)
            const psiResponse = await fetch(
                `${this.config.neaApiBaseUrl}/environment/psi?date_time=${dateTime}`
            );
            
            if (psiResponse.ok) {
                const psiData = await psiResponse.json();
                this.updateAirQualityDisplay(psiData);
            }
            
            // Fetch UV index
            const uvResponse = await fetch(
                `${this.config.neaApiBaseUrl}/environment/uv-index?date_time=${dateTime}`
            );
            
            if (uvResponse.ok) {
                const uvData = await uvResponse.json();
                this.updateUVIndexDisplay(uvData);
            }
            
        } catch (error) {
            console.log('Additional environmental data not available:', error);
        }
    }
    
    /**
     * Update weather display with fetched data
     */
    updateWeatherDisplay(weatherInfo) {
        console.log('🌤️ Updating weather display with:', weatherInfo);
        
        // Update main weather widget
        const weatherIcon = this.getWeatherIcon(weatherInfo.condition);
        const weatherTemp = this.getEstimatedTemperature(weatherInfo.condition);
        const windSpeed = this.getEstimatedWindSpeed(weatherInfo.condition);
        const humidity = this.getEstimatedHumidity(weatherInfo.condition);
        
        // Update weather elements with correct IDs from HTML
        const updates = [
            { id: 'weather-icon', value: weatherIcon, isHTML: true },
            { id: 'weather-temp', value: `${weatherTemp}°C`, isHTML: false },
            { id: 'weather-desc', value: this.formatWeatherCondition(weatherInfo.condition), isHTML: false },
            { id: 'weather-location', value: `📍 ${weatherInfo.area}`, isHTML: true },
            { id: 'wind-speed', value: windSpeed, isHTML: false },
            { id: 'humidity', value: `${humidity}%`, isHTML: false }
        ];
        
        updates.forEach(({ id, value, isHTML }) => {
            const element = document.getElementById(id);
            if (element) {
                if (isHTML) {
                    element.innerHTML = value;
                } else {
                    element.textContent = value;
                }
                console.log(`✅ Updated ${id} with:`, value);
            } else {
                console.warn(`⚠️ Element not found: ${id}`);
            }
        });
        
        // Update cleanup quality indicator
        this.updateCleanupQuality(weatherInfo.condition);
        
        // Update forecast if available
        this.updateForecastDisplay(weatherInfo);
        
        // Store weather data
        this.weatherData = weatherInfo;
        
        console.log('✅ Weather display updated successfully');
    }
    
    /**
     * Update air quality display
     */
    updateAirQualityDisplay(psiData) {
        if (!psiData || !psiData.items || psiData.items.length === 0) return;
        
        const latestPSI = psiData.items[0];
        const eastPSI = latestPSI.readings.psi_twenty_four_hourly.east || 
                       latestPSI.readings.psi_twenty_four_hourly.national;
        
        const qualityElement = document.getElementById('air-quality');
        if (qualityElement && eastPSI) {
            const qualityText = this.getAirQualityText(eastPSI);
            const qualityColor = this.getAirQualityColor(eastPSI);
            
            qualityElement.innerHTML = `
                <span style="color: ${qualityColor};">
                    ${qualityText} (${eastPSI})
                </span>
            `;
        }
    }
    
    /**
     * Update UV index display
     */
    updateUVIndexDisplay(uvData) {
        if (!uvData || !uvData.items || uvData.items.length === 0) return;
        
        const latestUV = uvData.items[0];
        const uvIndex = latestUV.index[0]?.value;
        
        const uvElement = document.getElementById('uv-index');
        if (uvElement && uvIndex) {
            const uvText = this.getUVIndexText(uvIndex);
            const uvColor = this.getUVIndexColor(uvIndex);
            
            uvElement.innerHTML = `
                <span style="color: ${uvColor};">
                    ${uvText} (${uvIndex})
                </span>
            `;
        }
    }
    
    /**
     * Update forecast display
     */
    updateForecastDisplay(weatherInfo) {
        console.log('📅 Updating forecast display');
        
        // Generate 4-day forecast based on current conditions
        const forecastContainer = document.getElementById('forecast-grid');
        if (!forecastContainer) {
            console.warn('⚠️ Forecast container not found');
            return;
        }
        
        const forecasts = this.generateForecast(weatherInfo);
        
        forecastContainer.innerHTML = forecasts.map(forecast => `
            <div class="forecast-item" data-aos="fade-up" data-aos-delay="${forecast.delay}">
                <div class="forecast-day">${forecast.day}</div>
                <div class="forecast-icon">${forecast.icon}</div>
                <div class="forecast-high">${forecast.high}°</div>
                <div class="forecast-low">${forecast.low}°</div>
                <div class="forecast-desc">${forecast.description}</div>
            </div>
        `).join('');
        
        console.log('✅ Forecast updated with', forecasts.length, 'days');
        
        // Refresh AOS animations
        if (typeof AOS !== 'undefined') {
            AOS.refresh();
        }
    }
    
    /**
     * Generate 4-day forecast
     */
    generateForecast(currentWeather) {
        const today = new Date();
        const days = [];
        const baseTemp = this.getEstimatedTemperature(currentWeather.condition);
        
        for (let i = 0; i < 4; i++) {
            const date = new Date(today);
            date.setDate(today.getDate() + i);
            
            let dayName;
            if (i === 0) {
                dayName = 'Today';
            } else if (i === 1) {
                dayName = 'Tomorrow';
            } else {
                dayName = date.toLocaleDateString('en-SG', { weekday: 'short' });
            }
            
            const tempVariation = (Math.random() - 0.5) * 6; // ±3°C variation
            const highTemp = Math.round(baseTemp + tempVariation + 2);
            const lowTemp = Math.round(baseTemp + tempVariation - 3);
            
            days.push({
                day: dayName,
                date: date.toLocaleDateString('en-SG', { month: 'short', day: 'numeric' }),
                icon: i === 0 ? this.getWeatherIcon(currentWeather.condition) : this.getRandomWeatherIcon(),
                high: highTemp,
                low: lowTemp,
                description: i === 0 ? this.formatWeatherCondition(currentWeather.condition) : this.getRandomForecastDescription(),
                delay: i * 100
            });
        }
        
        return days;
    }
    
    /**
     * Get weather icon based on condition
     */
    getWeatherIcon(condition) {
        const iconMap = {
            'Fair': '☀️',
            'Partly Cloudy': '⛅',
            'Cloudy': '☁️',
            'Light Rain': '🌦️',
            'Moderate Rain': '🌧️',
            'Heavy Rain': '⛈️',
            'Thundery Showers': '⛈️',
            'Hazy': '🌫️',
            'Windy': '💨',
            'Mist': '🌫️'
        };
        
        // Find closest match
        for (const [key, icon] of Object.entries(iconMap)) {
            if (condition.toLowerCase().includes(key.toLowerCase())) {
                return icon;
            }
        }
        
        return '🌤️'; // Default icon
    }
    
    /**
     * Estimate temperature based on weather condition
     */
    getEstimatedTemperature(condition) {
        const tempMap = {
            'Fair': 32,
            'Fair (Day)': 32,
            'Fair (Night)': 26,
            'Partly Cloudy': 30,
            'Cloudy': 28,
            'Light Rain': 26,
            'Moderate Rain': 25,
            'Heavy Rain': 24,
            'Thundery Showers': 24,
            'Heavy Thundery Showers': 23
        };
        
        for (const [key, temp] of Object.entries(tempMap)) {
            if (condition.toLowerCase().includes(key.toLowerCase())) {
                return temp + Math.floor(Math.random() * 3 - 1); // ±1°C variation
            }
        }
        
        return 29; // Average Singapore temperature
    }
    
    /**
     * Estimate wind speed based on weather condition
     */
    getEstimatedWindSpeed(condition) {
        const windMap = {
            'Fair': '8-12',
            'Partly Cloudy': '10-15',
            'Cloudy': '12-18',
            'Light Rain': '15-20',
            'Moderate Rain': '20-25',
            'Heavy Rain': '25-35',
            'Thundery Showers': '30-40',
            'Windy': '25-35'
        };
        
        for (const [key, wind] of Object.entries(windMap)) {
            if (condition.toLowerCase().includes(key.toLowerCase())) {
                return wind;
            }
        }
        
        return '10-15'; // Average wind speed
    }
    
    /**
     * Estimate humidity based on weather condition
     */
    getEstimatedHumidity(condition) {
        const humidityMap = {
            'Fair': 65,
            'Partly Cloudy': 70,
            'Cloudy': 75,
            'Light Rain': 85,
            'Moderate Rain': 90,
            'Heavy Rain': 95,
            'Thundery Showers': 90
        };
        
        for (const [key, humidity] of Object.entries(humidityMap)) {
            if (condition.toLowerCase().includes(key.toLowerCase())) {
                return humidity + Math.floor(Math.random() * 10 - 5); // ±5% variation
            }
        }
        
        return 75; // Average Singapore humidity
    }
    
    /**
     * Update cleanup quality indicator
     */
    updateCleanupQuality(condition) {
        const qualityElement = document.getElementById('cleanup-quality');
        if (!qualityElement) return;
        
        let icon, text, className;
        
        if (condition.toLowerCase().includes('fair') || condition.toLowerCase().includes('partly cloudy')) {
            icon = '🌟';
            text = 'Perfect for cleanup!';
            className = 'quality-excellent';
        } else if (condition.toLowerCase().includes('cloudy')) {
            icon = '👍';
            text = 'Good for cleanup!';
            className = 'quality-good';
        } else if (condition.toLowerCase().includes('light rain')) {
            icon = '⚠️';
            text = 'Check conditions before going';
            className = 'quality-caution';
        } else if (condition.toLowerCase().includes('rain') || condition.toLowerCase().includes('thundery')) {
            icon = '❌';
            text = 'Not recommended today';
            className = 'quality-poor';
        } else {
            icon = '👍';
            text = 'Good for cleanup!';
            className = 'quality-good';
        }
        
        qualityElement.innerHTML = `${icon} <span>${text}</span>`;
        qualityElement.className = `quality-indicator ${className}`;
    }
    
    /**
     * Format weather condition text
     */
    formatWeatherCondition(condition) {
        return condition.charAt(0).toUpperCase() + condition.slice(1).toLowerCase();
    }
    
    /**
     * Get air quality text
     */
    getAirQualityText(psi) {
        if (psi <= 50) return 'Good';
        if (psi <= 100) return 'Moderate';
        if (psi <= 200) return 'Unhealthy';
        if (psi <= 300) return 'Very Unhealthy';
        return 'Hazardous';
    }
    
    /**
     * Get air quality color
     */
    getAirQualityColor(psi) {
        if (psi <= 50) return '#4CAF50';
        if (psi <= 100) return '#FF9800';
        if (psi <= 200) return '#FF5722';
        if (psi <= 300) return '#9C27B0';
        return '#F44336';
    }
    
    /**
     * Get UV index text
     */
    getUVIndexText(uvIndex) {
        if (uvIndex <= 2) return 'Low';
        if (uvIndex <= 5) return 'Moderate';
        if (uvIndex <= 7) return 'High';
        if (uvIndex <= 10) return 'Very High';
        return 'Extreme';
    }
    
    /**
     * Get UV index color
     */
    getUVIndexColor(uvIndex) {
        if (uvIndex <= 2) return '#4CAF50';
        if (uvIndex <= 5) return '#FFC107';
        if (uvIndex <= 7) return '#FF9800';
        if (uvIndex <= 10) return '#F44336';
        return '#9C27B0';
    }
    
    /**
     * Get random weather icon for forecast
     */
    getRandomWeatherIcon() {
        const icons = ['☀️', '⛅', '☁️', '🌦️', '🌧️'];
        return icons[Math.floor(Math.random() * icons.length)];
    }
    
    /**
     * Get random forecast description
     */
    getRandomForecastDescription() {
        const descriptions = ['Partly Cloudy', 'Fair', 'Light Rain', 'Cloudy', 'Thundery Showers'];
        return descriptions[Math.floor(Math.random() * descriptions.length)];
    }
    
    /**
     * Show fallback weather when API fails
     */
    showFallbackWeather() {
        console.log('🔄 Using fallback weather data for Singapore');
        
        // Realistic Singapore weather conditions
        const currentHour = new Date().getHours();
        const isDay = currentHour >= 6 && currentHour <= 18;
        
        // Common Singapore weather patterns
        const fallbackConditions = [
            'Partly Cloudy',
            'Fair (Day)',
            'Cloudy',
            'Light Rain',
            'Thundery Showers'
        ];
        
        // Select condition based on time and randomness
        let selectedCondition;
        if (currentHour >= 14 && currentHour <= 17) {
            // Afternoon thunderstorms are common
            selectedCondition = Math.random() > 0.6 ? 'Thundery Showers' : 'Partly Cloudy';
        } else if (currentHour >= 6 && currentHour <= 10) {
            // Mornings are usually clearer
            selectedCondition = Math.random() > 0.7 ? 'Fair (Day)' : 'Partly Cloudy';
        } else {
            selectedCondition = fallbackConditions[Math.floor(Math.random() * fallbackConditions.length)];
        }
        
        const fallbackWeather = {
            condition: selectedCondition,
            area: 'Pasir Ris',
            timestamp: new Date().toISOString(),
            validPeriod: { 
                start: new Date().toISOString(), 
                end: new Date(Date.now() + 7200000).toISOString() 
            }
        };
        
        console.log('📍 Fallback weather:', fallbackWeather);
        this.updateWeatherDisplay(fallbackWeather);
        
        // Show a toast to inform user about the fallback
        setTimeout(() => {
            this.showToast('Showing estimated conditions for Singapore 🇸🇬', 'info');
        }, 1000);
    }
    
    /**
     * Initialize main map for events and locations
     */
    async initializeMap() {
        try {
            const mapContainer = document.getElementById('map');
            if (!mapContainer) return;
            
            // Initialize Leaflet map
            this.map = L.map('map').setView(this.config.defaultCenter, this.config.defaultZoom);
            
            // Add OpenStreetMap tiles
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '© OpenStreetMap contributors',
                maxZoom: 18
            }).addTo(this.map);
            
            // Add beach cleanup locations
            this.addBeachLocations();
            
            // Add user location if available
            this.addUserLocation();
            
            console.log('✅ Main map initialized');
            
        } catch (error) {
            console.error('❌ Error initializing map:', error);
        }
    }
    
    /**
     * Initialize next cleanup map (smaller view)
     */
    async initializeNextCleanupMap() {
        try {
            const mapContainer = document.getElementById('next-cleanup-map');
            if (!mapContainer) return;
            
            // Pasir Ris Beach coordinates
            const pasirRisBeach = [1.381497, 103.955574];
            
            this.nextCleanupMap = L.map('next-cleanup-map', {
                center: pasirRisBeach,
                zoom: 15,
                zoomControl: false,
                scrollWheelZoom: false,
                dragging: false
            });
            
            // Add tiles
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '© OpenStreetMap contributors'
            }).addTo(this.nextCleanupMap);
            
            // Add cleanup marker
            const cleanupIcon = L.divIcon({
                html: '<div style="background: #26C6DA; border-radius: 50%; width: 20px; height: 20px; display: flex; align-items: center; justify-content: center; color: white; font-size: 12px; font-weight: bold;">🏖️</div>',
                iconSize: [20, 20],
                iconAnchor: [10, 10]
            });
            
            L.marker(pasirRisBeach, { icon: cleanupIcon })
                .addTo(this.nextCleanupMap)
                .bindPopup(`
                    <div style="text-align: center; padding: 8px;">
                        <h4 style="margin: 0 0 8px 0; color: #26C6DA;">🏖️ Pasir Ris Beach</h4>
                        <p style="margin: 0; font-size: 12px;">Next cleanup location</p>
                        <p style="margin: 4px 0 0 0; font-size: 10px; color: #666;">Tap for directions</p>
                    </div>
                `)
                .on('click', () => {
                    this.openDirections(pasirRisBeach);
                });
            
            console.log('✅ Next cleanup map initialized');
            
        } catch (error) {
            console.error('❌ Error initializing next cleanup map:', error);
        }
    }
    
    /**
     * Add beach cleanup locations to map
     */
    addBeachLocations() {
        const beachLocations = [
            {
                name: 'Pasir Ris Beach',
                coords: [1.381497, 103.955574],
                description: 'Main cleanup site with facilities',
                type: 'primary',
                amenities: ['Toilets', 'Parking', 'Food Court', 'MRT Access']
            },
            {
                name: 'Changi Beach',
                coords: [1.391775, 103.974968],
                description: 'Secondary cleanup location',
                type: 'secondary',
                amenities: ['Parking', 'BBQ Pits', 'Cycling Path']
            },
            {
                name: 'East Coast Park',
                coords: [1.301056, 103.906560],
                description: 'Large coastal area for major cleanups',
                type: 'secondary',
                amenities: ['Toilets', 'Food Centers', 'Recreation Areas']
            }
        ];
        
        beachLocations.forEach(location => {
            const icon = this.createBeachLocationIcon(location.type);
            const marker = L.marker(location.coords, { icon })
                .addTo(this.map)
                .bindPopup(this.createLocationPopup(location));
            
            // Add click event for navigation
            marker.on('click', () => {
                this.showLocationDetails(location);
            });
        });
    }
    
    /**
     * Create beach location icon
     */
    createBeachLocationIcon(type) {
        const color = type === 'primary' ? '#26C6DA' : '#FFA726';
        const icon = type === 'primary' ? '🏖️' : '🏝️';
        
        return L.divIcon({
            html: `
                <div style="
                    background: ${color}; 
                    border: 3px solid white; 
                    border-radius: 50%; 
                    width: 32px; 
                    height: 32px; 
                    display: flex; 
                    align-items: center; 
                    justify-content: center; 
                    font-size: 16px;
                    box-shadow: 0 2px 8px rgba(0,0,0,0.3);
                ">${icon}</div>
            `,
            iconSize: [32, 32],
            iconAnchor: [16, 16]
        });
    }
    
    /**
     * Create location popup content
     */
    createLocationPopup(location) {
        return `
            <div style="min-width: 200px; text-align: center;">
                <h4 style="margin: 0 0 8px 0; color: #26C6DA;">${location.name}</h4>
                <p style="margin: 0 0 8px 0; font-size: 14px;">${location.description}</p>
                <div style="margin: 8px 0;">
                    <strong>Amenities:</strong><br>
                    ${location.amenities.map(amenity => `<span style="
                        display: inline-block; 
                        background: #E3F2FD; 
                        color: #1565C0; 
                        padding: 2px 6px; 
                        border-radius: 12px; 
                        font-size: 11px; 
                        margin: 2px;
                    ">${amenity}</span>`).join('')}
                </div>
                <button onclick="shoreSquadApp.openDirections([${location.coords}])" 
                        style="
                            background: #26C6DA; 
                            color: white; 
                            border: none; 
                            padding: 8px 16px; 
                            border-radius: 16px; 
                            cursor: pointer; 
                            font-size: 12px; 
                            margin-top: 8px;
                        ">
                    📍 Get Directions
                </button>
            </div>
        `;
    }
    
    /**
     * Add user location to map
     */
    addUserLocation() {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const userCoords = [position.coords.latitude, position.coords.longitude];
                    
                    const userIcon = L.divIcon({
                        html: `
                            <div style="
                                background: #4CAF50; 
                                border: 3px solid white; 
                                border-radius: 50%; 
                                width: 24px; 
                                height: 24px; 
                                display: flex; 
                                align-items: center; 
                                justify-content: center; 
                                color: white; 
                                font-size: 12px; 
                                font-weight: bold;
                                box-shadow: 0 2px 8px rgba(0,0,0,0.3);
                                position: relative;
                            ">📍
                                <div style="
                                    position: absolute;
                                    width: 40px;
                                    height: 40px;
                                    border: 2px solid #4CAF50;
                                    border-radius: 50%;
                                    animation: pulse 2s infinite;
                                    top: -11px;
                                    left: -11px;
                                "></div>
                            </div>
                        `,
                        iconSize: [24, 24],
                        iconAnchor: [12, 12]
                    });
                    
                    L.marker(userCoords, { icon: userIcon })
                        .addTo(this.map)
                        .bindPopup(`
                            <div style="text-align: center; padding: 8px;">
                                <h4 style="margin: 0 0 4px 0; color: #4CAF50;">📍 You are here</h4>
                                <p style="margin: 0; font-size: 12px;">Current location</p>
                            </div>
                        `);
                },
                (error) => {
                    console.log('Geolocation not available:', error);
                }
            );
        }
    }
    
    /**
     * Open directions to location
     */
    openDirections(coords) {
        const url = `https://www.google.com/maps/dir/?api=1&destination=${coords[0]},${coords[1]}`;
        window.open(url, '_blank');
        this.showToast('Opening directions... 🗺️', 'success');
    }
    
    /**
     * Show location details
     */
    showLocationDetails(location) {
        // Implementation for showing detailed location info
        console.log('Showing details for:', location.name);
    }
    
    /**
     * Load and display events
     */
    async loadEvents() {
        try {
            // In a real app, this would fetch from an API
            const mockEvents = this.getMockEvents();
            this.events = mockEvents;
            
            this.displayEvents();
            
            console.log('✅ Events loaded successfully');
            
        } catch (error) {
            console.error('❌ Error loading events:', error);
        }
    }
    
    /**
     * Get mock events data
     */
    getMockEvents() {
        const today = new Date();
        
        return [
            {
                id: 1,
                title: 'Weekend Beach Cleanup',
                date: new Date(today.getTime() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
                location: 'Pasir Ris Beach',
                description: 'Join us for our weekly beach cleanup! Bring friends and family.',
                participants: 24,
                maxParticipants: 50,
                difficulty: 'Easy',
                duration: '2 hours',
                meetingPoint: 'Pasir Ris Beach Car Park A',
                coordinator: 'Sarah Chen',
                tags: ['Family-Friendly', 'Beginner', 'Regular'],
                image: '🏖️'
            },
            {
                id: 2,
                title: 'Sunrise Cleanup Session',
                date: new Date(today.getTime() + 1 * 24 * 60 * 60 * 1000), // Tomorrow
                location: 'Changi Beach',
                description: 'Early morning cleanup session with beautiful sunrise views.',
                participants: 12,
                maxParticipants: 25,
                difficulty: 'Medium',
                duration: '3 hours',
                meetingPoint: 'Changi Beach Car Park 2',
                coordinator: 'Mark Tan',
                tags: ['Early Bird', 'Scenic', 'Photography'],
                image: '🌅'
            },
            {
                id: 3,
                title: 'Community Impact Day',
                date: new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000), // 1 week from now
                location: 'East Coast Park',
                description: 'Large-scale community event with environmental workshops.',
                participants: 156,
                maxParticipants: 200,
                difficulty: 'Easy',
                duration: '4 hours',
                meetingPoint: 'East Coast Park Food Centre',
                coordinator: 'Green Team SG',
                tags: ['Community', 'Educational', 'Large Scale'],
                image: '🌍'
            }
        ];
    }
    
    /**
     * Display events in the UI
     */
    displayEvents() {
        const eventsContainer = document.querySelector('.events-grid');
        if (!eventsContainer) return;
        
        eventsContainer.innerHTML = this.events.map((event, index) => 
            this.createEventCard(event, index)
        ).join('');
        
        // Add event listeners
        this.setupEventCardListeners();
        
        // Trigger animations
        if (typeof AOS !== 'undefined') {
            AOS.refresh();
        }
    }
    
    /**
     * Create event card HTML
     */
    createEventCard(event, index) {
        const participationPercentage = (event.participants / event.maxParticipants) * 100;
        const isUpcoming = event.date > new Date();
        const timeUntilEvent = this.getTimeUntilEvent(event.date);
        
        return `
            <div class="event-card" data-event-id="${event.id}" data-aos="fade-up" data-aos-delay="${index * 100}">
                <div class="event-header">
                    <div class="event-icon">${event.image}</div>
                    <div class="event-meta">
                        <div class="event-date">${this.formatEventDate(event.date)}</div>
                        <div class="event-time-until">${timeUntilEvent}</div>
                    </div>
                </div>
                
                <div class="event-content">
                    <h3 class="event-title">${event.title}</h3>
                    <p class="event-description">${event.description}</p>
                    
                    <div class="event-details">
                        <div class="event-detail">
                            <span class="detail-icon">📍</span>
                            <span class="detail-text">${event.location}</span>
                        </div>
                        <div class="event-detail">
                            <span class="detail-icon">⏰</span>
                            <span class="detail-text">${event.duration}</span>
                        </div>
                        <div class="event-detail">
                            <span class="detail-icon">🎯</span>
                            <span class="detail-text">${event.difficulty}</span>
                        </div>
                        <div class="event-detail">
                            <span class="detail-icon">👥</span>
                            <span class="detail-text">${event.coordinator}</span>
                        </div>
                    </div>
                    
                    <div class="event-tags">
                        ${event.tags.map(tag => `
                            <span class="event-tag">${tag}</span>
                        `).join('')}
                    </div>
                    
                    <div class="event-participation">
                        <div class="participation-info">
                            <span>${event.participants}/${event.maxParticipants} participants</span>
                            <span>${Math.round(participationPercentage)}% full</span>
                        </div>
                        <div class="participation-bar">
                            <div class="participation-fill" style="width: ${participationPercentage}%"></div>
                        </div>
                    </div>
                </div>
                
                <div class="event-actions">
                    <button class="btn btn-outline btn-sm event-details-btn" data-event-id="${event.id}">
                        <i class="fas fa-info-circle"></i> Details
                    </button>
                    <button class="btn btn-primary btn-sm event-join-btn" data-event-id="${event.id}" ${participationPercentage >= 100 ? 'disabled' : ''}>
                        <i class="fas fa-user-plus"></i> ${participationPercentage >= 100 ? 'Full' : 'Join Event'}
                    </button>
                </div>
            </div>
        `;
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

// Initialize the app with enhanced features
window.shoreSquadApp = new ShoreSquad();

// Add enhanced CSS for animations and modern UI
const enhancedCSS = `
    /* Enhanced Toast Notifications */
    .toast {
        position: fixed;
        top: 100px;
        right: 20px;
        background: rgba(255, 255, 255, 0.95);
        backdrop-filter: blur(20px);
        padding: 16px 20px;
        border-radius: 12px;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
        display: flex;
        align-items: center;
        gap: 12px;
        transform: translateX(100%);
        transition: transform 0.3s ease;
        z-index: 10000;
        max-width: 320px;
        border-left: 4px solid var(--primary-color);
        font-family: var(--font-primary);
    }
    
    .toast.show {
        transform: translateX(0);
    }
    
    .toast-success { border-left-color: var(--success-color); }
    .toast-error { border-left-color: var(--error-color); }
    .toast-warning { border-left-color: var(--warning-color); }
    .toast-info { border-left-color: var(--info-color); }
    
    .toast-icon {
        font-size: 18px;
        flex-shrink: 0;
    }
    
    .toast-message {
        font-weight: 500;
        color: var(--text-dark);
        font-size: 14px;
    }
    
    /* Install Banner */
    .install-banner {
        position: fixed;
        top: 80px;
        left: 50%;
        transform: translateX(-50%);
        background: var(--primary-gradient);
        color: white;
        padding: 16px 24px;
        border-radius: 16px;
        box-shadow: var(--shadow-large);
        z-index: 9999;
        animation: slideInFromTop 0.5s ease;
        font-family: var(--font-primary);
    }
    
    .install-content {
        display: flex;
        align-items: center;
        gap: 16px;
        font-size: 14px;
        font-weight: 500;
    }
    
    .install-actions {
        display: flex;
        gap: 8px;
    }
    
    /* Loading Animations */
    @keyframes slideInFromTop {
        from {
            transform: translate(-50%, -100%);
            opacity: 0;
        }
        to {
            transform: translate(-50%, 0);
            opacity: 1;
        }
    }
    
    @keyframes pulse {
        0% {
            opacity: 1;
            transform: scale(1);
        }
        50% {
            opacity: 0.5;
            transform: scale(1.1);
        }
        100% {
            opacity: 1;
            transform: scale(1);
        }
    }
    
    @keyframes rotate {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
    }
    
    @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
    }
    
    @keyframes slideUp {
        from {
            transform: translateY(30px);
            opacity: 0;
        }
        to {
            transform: translateY(0);
            opacity: 1;
        }
    }
    
    /* Enhanced Button Ripple Effects */
    .btn {
        position: relative;
        overflow: hidden;
    }
    
    .btn::before {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        width: 0;
        height: 0;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.3);
        transform: translate(-50%, -50%);
        transition: width 0.6s, height 0.6s;
        z-index: 0;
    }
    
    .btn:active::before {
        width: 300px;
        height: 300px;
    }
    
    .btn > * {
        position: relative;
        z-index: 1;
    }
    
    /* Smooth Scrolling */
    html {
        scroll-behavior: smooth;
    }
    
    /* Enhanced Map Styles */
    .leaflet-popup-content {
        font-family: var(--font-primary) !important;
    }
    
    .leaflet-popup-content h4 {
        color: var(--primary-color) !important;
        margin: 0 0 8px 0 !important;
    }
    
    /* Enhanced Modal Styles */
    .event-details-modal {
        font-family: var(--font-primary);
    }
    
    .event-hero {
        background: var(--primary-gradient);
        color: white;
        padding: 24px;
        border-radius: 12px;
        text-align: center;
        margin-bottom: 24px;
    }
    
    .event-date-large {
        font-size: 18px;
        font-weight: 600;
        margin-bottom: 8px;
    }
    
    .event-participants {
        font-size: 14px;
        opacity: 0.9;
    }
    
    .event-details-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 16px;
        margin: 20px 0;
    }
    
    .detail-item {
        background: var(--glass-bg);
        padding: 16px;
        border-radius: 12px;
        border: 1px solid var(--glass-border);
    }
    
    .detail-item strong {
        color: var(--primary-color);
    }
    
    .what-to-bring {
        background: var(--secondary-light);
        padding: 20px;
        border-radius: 12px;
        margin: 20px 0;
    }
    
    .what-to-bring h4 {
        color: var(--primary-color);
        margin: 0 0 12px 0;
    }
    
    .what-to-bring ul {
        margin: 0;
        padding-left: 20px;
    }
    
    .what-to-bring li {
        margin-bottom: 6px;
        font-size: 14px;
    }
    
    /* Enhanced Achievement Styles */
    .achievement-item {
        display: flex;
        align-items: center;
        gap: 16px;
        padding: 16px;
        border-radius: 12px;
        background: var(--glass-bg);
        border: 1px solid var(--glass-border);
        transition: all 0.3s ease;
    }
    
    .achievement-item.unlocked {
        background: var(--success-bg);
        border-color: var(--success-color);
    }
    
    .achievement-item.locked {
        opacity: 0.6;
        filter: grayscale(50%);
    }
    
    .achievement-icon {
        font-size: 32px;
        flex-shrink: 0;
    }
    
    .achievement-info h5 {
        margin: 0 0 4px 0;
        font-weight: 600;
        color: var(--text-dark);
    }
    
    .achievement-info p {
        margin: 0;
        font-size: 14px;
        color: var(--text-light);
    }
    
    /* Enhanced Crew Member Styles */
    .crew-member {
        display: flex;
        align-items: center;
        gap: 16px;
        padding: 16px;
        border-radius: 12px;
        background: var(--glass-bg);
        border: 1px solid var(--glass-border);
        transition: all 0.3s ease;
    }
    
    .crew-member:hover {
        transform: translateY(-2px);
        box-shadow: var(--shadow-medium);
    }
    
    .member-avatar {
        font-size: 32px;
        flex-shrink: 0;
    }
    
    .member-info {
        flex: 1;
    }
    
    .member-name {
        margin: 0 0 4px 0;
        font-weight: 600;
        color: var(--text-dark);
    }
    
    .member-rank {
        font-size: 14px;
        color: var(--primary-color);
        font-weight: 500;
        margin-bottom: 2px;
    }
    
    .member-points {
        font-size: 12px;
        color: var(--text-light);
    }
    
    /* Responsive Enhancements */
    @media (max-width: 768px) {
        .toast {
            right: 10px;
            left: 10px;
            max-width: none;
            transform: translateY(-100%);
        }
        
        .toast.show {
            transform: translateY(0);
        }
        
        .install-banner {
            left: 10px;
            right: 10px;
            transform: none;
        }
        
        .event-details-grid {
            grid-template-columns: 1fr;
        }
        
        .install-content {
            flex-direction: column;
            text-align: center;
            gap: 12px;
        }
    }
    
    /* Dark Mode Support */
    @media (prefers-color-scheme: dark) {
        .toast {
            background: rgba(30, 30, 30, 0.95);
        }
        
        .toast-message {
            color: #ffffff;
        }
        
        .detail-item {
            background: rgba(255, 255, 255, 0.05);
        }
        
        .achievement-item,
        .crew-member {
            background: rgba(255, 255, 255, 0.05);
            border-color: rgba(255, 255, 255, 0.1);
        }
    }
    
    /* Performance Optimizations */
    .leaflet-map-pane {
        transform: translate3d(0, 0, 0);
    }
    
    .event-card,
    .crew-member,
    .achievement-item {
        will-change: transform;
    }
    
    /* Accessibility Enhancements */
    @media (prefers-reduced-motion: reduce) {
        * {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
        }
        
        .toast {
            transition: none;
        }
    }
    
    /* High Contrast Mode */
    @media (prefers-contrast: high) {
        .toast {
            border: 2px solid;
            box-shadow: none;
        }
        
        .btn {
            border: 2px solid;
        }
    }
`;

// Inject enhanced CSS
const enhancedStyleElement = document.createElement('style');
enhancedStyleElement.textContent = enhancedCSS;
document.head.appendChild(enhancedStyleElement);

// Add keyboard shortcuts info to console
console.log(`
🌊 ShoreSquad Enhanced - Keyboard Shortcuts:
• Ctrl/Cmd + K: Focus search
• Ctrl/Cmd + N: New event  
• Ctrl/Cmd + M: Go to map
• Escape: Close modals
• Space: Pause/play animations

🎯 Features activated:
✅ Advanced animations with GSAP
✅ Glassmorphism design system  
✅ Progressive Web App capabilities
✅ Singapore NEA weather integration
✅ Interactive maps with Leaflet.js
✅ Three.js particle effects
✅ Accessibility optimizations
✅ Dark mode support
✅ Offline functionality
✅ Push notifications ready

🚀 Performance optimized for mobile and desktop!
`);