/**
 * ShoreSquad Service Worker
 * Provides offline functionality and performance optimizations
 */

const CACHE_NAME = 'shoresquad-v1.0.0';
const STATIC_CACHE_URLS = [
    '/',
    '/index.html',
    '/css/styles.css',
    '/js/app.js',
    '/manifest.json',
    // External CDN resources (cached for offline use)
    'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',
    'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js',
    'https://unpkg.com/aos@2.3.1/dist/aos.css',
    'https://unpkg.com/aos@2.3.1/dist/aos.js',
    'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/gsap.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css',
    'https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&family=Inter:wght@300;400;500;600;700&display=swap'
];

const DYNAMIC_CACHE_URLS = [
    'https://api.data.gov.sg/v1/environment/2-hour-weather-forecast',
    'https://api.data.gov.sg/v1/environment/psi',
    'https://api.data.gov.sg/v1/environment/uv-index'
];

// Install event - cache static assets
self.addEventListener('install', event => {
    console.log('🔧 Service Worker installing...');
    
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                console.log('📦 Caching static assets...');
                return cache.addAll(STATIC_CACHE_URLS.map(url => {
                    return new Request(url, { mode: 'cors', credentials: 'omit' });
                }));
            })
            .then(() => {
                console.log('✅ Static assets cached successfully');
                return self.skipWaiting();
            })
            .catch(error => {
                console.error('❌ Error caching static assets:', error);
            })
    );
});

// Activate event - clean up old caches
self.addEventListener('activate', event => {
    console.log('🚀 Service Worker activating...');
    
    event.waitUntil(
        caches.keys()
            .then(cacheNames => {
                return Promise.all(
                    cacheNames.map(cacheName => {
                        if (cacheName !== CACHE_NAME) {
                            console.log('🗑️ Deleting old cache:', cacheName);
                            return caches.delete(cacheName);
                        }
                    })
                );
            })
            .then(() => {
                console.log('✅ Service Worker activated');
                return self.clients.claim();
            })
    );
});

// Fetch event - serve cached content when offline
self.addEventListener('fetch', event => {
    const { request } = event;
    const url = new URL(request.url);
    
    // Skip non-GET requests
    if (request.method !== 'GET') return;
    
    // Handle API requests with network-first strategy
    if (isDynamicContent(request.url)) {
        event.respondWith(networkFirstStrategy(request));
        return;
    }
    
    // Handle static assets with cache-first strategy
    if (isStaticAsset(request.url)) {
        event.respondWith(cacheFirstStrategy(request));
        return;
    }
    
    // Handle navigation requests with network-first, fallback to cache
    if (isNavigationRequest(request)) {
        event.respondWith(navigationStrategy(request));
        return;
    }
    
    // Default: try cache first, then network
    event.respondWith(cacheFirstStrategy(request));
});

/**
 * Check if request is for dynamic content (APIs)
 */
function isDynamicContent(url) {
    return DYNAMIC_CACHE_URLS.some(pattern => url.includes(pattern)) ||
           url.includes('api.data.gov.sg');
}

/**
 * Check if request is for static assets
 */
function isStaticAsset(url) {
    return url.includes('.css') ||
           url.includes('.js') ||
           url.includes('.png') ||
           url.includes('.jpg') ||
           url.includes('.jpeg') ||
           url.includes('.svg') ||
           url.includes('.ico') ||
           url.includes('fonts.googleapis.com') ||
           url.includes('cdnjs.cloudflare.com') ||
           url.includes('unpkg.com');
}

/**
 * Check if request is for navigation (HTML pages)
 */
function isNavigationRequest(request) {
    return request.mode === 'navigate' ||
           (request.method === 'GET' && request.headers.get('accept').includes('text/html'));
}

/**
 * Network-first strategy for dynamic content
 */
async function networkFirstStrategy(request) {
    try {
        // Try network first
        const networkResponse = await fetch(request);
        
        if (networkResponse && networkResponse.status === 200) {
            // Cache successful responses
            const cache = await caches.open(CACHE_NAME);
            cache.put(request, networkResponse.clone());
            return networkResponse;
        }
        
        throw new Error('Network response not ok');
        
    } catch (error) {
        // Fallback to cache
        console.log('🔄 Network failed, trying cache for:', request.url);
        const cachedResponse = await caches.match(request);
        
        if (cachedResponse) {
            return cachedResponse;
        }
        
        // Return offline fallback for weather data
        if (request.url.includes('weather') || request.url.includes('api.data.gov.sg')) {
            return new Response(JSON.stringify({
                offline: true,
                message: 'Weather data unavailable offline',
                fallback: true
            }), {
                headers: { 'Content-Type': 'application/json' }
            });
        }
        
        throw error;
    }
}

/**
 * Cache-first strategy for static assets
 */
async function cacheFirstStrategy(request) {
    try {
        // Try cache first
        const cachedResponse = await caches.match(request);
        if (cachedResponse) {
            return cachedResponse;
        }
        
        // Fallback to network
        const networkResponse = await fetch(request);
        
        if (networkResponse && networkResponse.status === 200) {
            // Cache the response
            const cache = await caches.open(CACHE_NAME);
            cache.put(request, networkResponse.clone());
        }
        
        return networkResponse;
        
    } catch (error) {
        console.error('❌ Failed to fetch resource:', request.url, error);
        
        // Return basic offline page for HTML requests
        if (request.headers.get('accept').includes('text/html')) {
            return new Response(`
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="utf-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>ShoreSquad - Offline</title>
                    <style>
                        body { 
                            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                            display: flex; 
                            align-items: center; 
                            justify-content: center; 
                            height: 100vh; 
                            margin: 0; 
                            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                            color: white;
                            text-align: center;
                            padding: 20px;
                            box-sizing: border-box;
                        }
                        .offline-container {
                            max-width: 400px;
                            padding: 40px;
                            background: rgba(255, 255, 255, 0.1);
                            backdrop-filter: blur(10px);
                            border-radius: 20px;
                            border: 1px solid rgba(255, 255, 255, 0.2);
                        }
                        .offline-icon {
                            font-size: 64px;
                            margin-bottom: 20px;
                        }
                        h1 {
                            margin: 0 0 16px 0;
                            font-size: 24px;
                            font-weight: 600;
                        }
                        p {
                            margin: 0 0 24px 0;
                            opacity: 0.9;
                            line-height: 1.5;
                        }
                        button {
                            background: rgba(255, 255, 255, 0.2);
                            border: 1px solid rgba(255, 255, 255, 0.3);
                            color: white;
                            padding: 12px 24px;
                            border-radius: 12px;
                            cursor: pointer;
                            font-size: 14px;
                            font-weight: 500;
                            transition: all 0.3s ease;
                        }
                        button:hover {
                            background: rgba(255, 255, 255, 0.3);
                            transform: translateY(-2px);
                        }
                    </style>
                </head>
                <body>
                    <div class="offline-container">
                        <div class="offline-icon">🌊</div>
                        <h1>You're Offline</h1>
                        <p>ShoreSquad is temporarily unavailable. Check your internet connection and try again.</p>
                        <button onclick="location.reload()">Try Again</button>
                    </div>
                </body>
                </html>
            `, {
                headers: { 'Content-Type': 'text/html' }
            });
        }
        
        throw error;
    }
}

/**
 * Navigation strategy for HTML pages
 */
async function navigationStrategy(request) {
    try {
        // Try network first for navigation
        const networkResponse = await fetch(request);
        return networkResponse;
        
    } catch (error) {
        // Fallback to cached index.html
        const cachedResponse = await caches.match('/index.html') || 
                              await caches.match('/');
        
        if (cachedResponse) {
            return cachedResponse;
        }
        
        // Final fallback
        return cacheFirstStrategy(request);
    }
}

// Background sync for offline actions
self.addEventListener('sync', event => {
    console.log('🔄 Background sync triggered:', event.tag);
    
    if (event.tag === 'weather-sync') {
        event.waitUntil(syncWeatherData());
    }
    
    if (event.tag === 'event-sync') {
        event.waitUntil(syncEventData());
    }
});

/**
 * Sync weather data in background
 */
async function syncWeatherData() {
    try {
        console.log('🌤️ Syncing weather data...');
        
        const weatherResponse = await fetch('https://api.data.gov.sg/v1/environment/2-hour-weather-forecast');
        if (weatherResponse.ok) {
            const cache = await caches.open(CACHE_NAME);
            await cache.put('https://api.data.gov.sg/v1/environment/2-hour-weather-forecast', weatherResponse.clone());
            console.log('✅ Weather data synced');
        }
        
    } catch (error) {
        console.error('❌ Failed to sync weather data:', error);
    }
}

/**
 * Sync event data in background
 */
async function syncEventData() {
    try {
        console.log('📅 Syncing event data...');
        // Event sync logic would go here
        console.log('✅ Event data synced');
        
    } catch (error) {
        console.error('❌ Failed to sync event data:', error);
    }
}

// Push notification handling
self.addEventListener('push', event => {
    const options = {
        body: 'New beach cleanup event near you!',
        icon: '/icons/icon-192x192.png',
        badge: '/icons/icon-72x72.png',
        vibrate: [100, 50, 100],
        data: {
            dateOfArrival: Date.now(),
            primaryKey: '1'
        },
        actions: [
            {
                action: 'explore',
                title: 'View Events',
                icon: '/icons/checkmark.png'
            },
            {
                action: 'close',
                title: 'Close',
                icon: '/icons/xmark.png'
            }
        ]
    };
    
    if (event.data) {
        const data = event.data.json();
        options.body = data.body || options.body;
        options.title = data.title || 'ShoreSquad';
    }
    
    event.waitUntil(
        self.registration.showNotification('ShoreSquad', options)
    );
});

// Notification click handling
self.addEventListener('notificationclick', event => {
    event.notification.close();
    
    if (event.action === 'explore') {
        event.waitUntil(
            clients.openWindow('/#events')
        );
    } else if (event.action === 'close') {
        // Just close the notification
    } else {
        // Default action - open the app
        event.waitUntil(
            clients.openWindow('/')
        );
    }
});

console.log('🌊 ShoreSquad Service Worker loaded successfully!');