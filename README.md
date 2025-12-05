# ShoreSquad 🌊

**Rally your crew, track weather, and hit the next beach cleanup with our dope map app!**

A Progressive Web App designed to mobilize young people for beach cleanups using weather tracking, interactive maps, and social features to make environmental action fun and connected.

## 🚀 Features

- **🗺️ Interactive Maps**: Find beach cleanup events near you with Leaflet.js integration
- **🌤️ Weather Tracking**: Real-time weather data for cleanup planning
- **👥 Social Crews**: Form groups, invite friends, and coordinate cleanup activities
- **📱 Progressive Web App**: Works offline with push notifications
- **♿ Accessibility**: Full keyboard navigation and screen reader support
- **🎨 Responsive Design**: Mobile-first design that works on all devices

## 🎨 Design System

### Color Palette
- **Primary Blue**: `#1E88E5` - Trust, reliability, ocean connection
- **Coral Accent**: `#FF6B6B` - Energy, youth, coral reef awareness
- **Wave Teal**: `#26C6DA` - Fresh, modern, water
- **Sandy Beige**: `#F5E6D3` - Beaches, natural warmth
- **Success Green**: `#4CAF50` - Environmental action, progress
- **Sunset Orange**: `#FF9800` - Energy, motivation
- **Deep Navy**: `#1A237E` - Headers, text, sophistication

### Typography
- **Font Family**: Poppins (Google Fonts)
- **Mobile-First**: Responsive font scaling
- **High Contrast**: Readable in bright sunlight conditions

## 🛠️ Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Maps**: Leaflet.js for interactive mapping
- **Weather**: OpenWeather API integration ready
- **PWA**: Service Worker, Web App Manifest
- **Development**: Live Server for hot reloading
- **Version Control**: Git

## 🏗️ Project Structure

```
ShoreSquad(2)/
├── css/
│   └── styles.css          # Main stylesheet with design system
├── js/
│   └── app.js             # Main application logic
├── assets/                # Images, icons, and media
├── index.html            # Main HTML5 document
├── manifest.json         # PWA manifest
├── package.json          # Dependencies and scripts
├── .gitignore           # Git ignore rules
└── README.md            # This file
```

## 🚀 Getting Started

### Prerequisites
- Node.js (for Live Server)
- Modern web browser
- Git

### Installation

1. **Clone the repository:**
   ```bash
   git clone <your-repo-url>
   cd ShoreSquad
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start development server:**
   ```bash
   npm run dev
   ```

4. **Open your browser:**
   - Development: `http://localhost:3000`
   - Production: `http://localhost:8080`

### Available Scripts

- `npm start` - Start production server on port 8080
- `npm run dev` - Start development server with auto-reload on port 3000
- `npm run build` - Build for production (placeholder)
- `npm run deploy` - Deploy to hosting (placeholder)

## 🔧 Configuration

### API Setup

1. **Weather API:**
   - Get API key from [OpenWeatherMap](https://openweathermap.org/api)
   - Update `config.weatherApiKey` in `js/app.js`

2. **Maps API:**
   - Optional: Get Mapbox token for enhanced maps
   - Update `config.mapboxToken` in `js/app.js`
   - Default uses OpenStreetMap (no API key required)

### Environment Variables
Create a `.env` file for API keys (not tracked by Git):
```env
WEATHER_API_KEY=your_openweather_api_key
MAPBOX_TOKEN=your_mapbox_token
```

## 📱 Progressive Web App

ShoreSquad is built as a PWA with:
- **Offline Support**: Core features work without internet
- **Install Prompts**: Add to home screen on mobile
- **Push Notifications**: Event reminders and updates
- **Service Worker**: Caching and background sync

## ♿ Accessibility Features

- **Semantic HTML**: Proper heading hierarchy and landmarks
- **Keyboard Navigation**: Full app usable without mouse
- **Screen Reader Support**: ARIA labels and descriptions
- **High Contrast Mode**: Adapts to user preferences
- **Touch Friendly**: 44px minimum touch targets
- **Reduced Motion**: Respects user motion preferences

## 🎯 UX Design Principles

1. **Mobile-First**: Primary usage on phones during beach activities
2. **High Contrast**: Readable in bright sunlight conditions
3. **Touch-Friendly**: Large buttons for wet/sandy hands
4. **Quick Actions**: One-tap event joining and status updates
5. **Offline Support**: Core features work without internet connection
6. **Social Integration**: Easy sharing and crew coordination

## 🌟 Key JavaScript Features

### Interactive Components
- **Real-time Weather**: Live weather updates with geolocation
- **Dynamic Maps**: Interactive event markers with popups
- **Event Management**: Create, join, and share cleanup events
- **Social Features**: Crew formation and friend invitations
- **Toast Notifications**: User feedback for all actions
- **Modal System**: Accessible popup dialogs

### Performance Optimizations
- **Lazy Loading**: Images and components load as needed
- **Debounced Inputs**: Smooth user interactions
- **Efficient DOM Updates**: Minimal reflows and repaints
- **Progressive Enhancement**: Works without JavaScript

### Modern Web APIs
- **Geolocation API**: Find nearby events
- **Web Share API**: Native sharing with fallbacks
- **Service Worker**: Offline functionality
- **Push API**: Event notifications
- **Intersection Observer**: Lazy loading and animations

## 📊 Browser Support

- Chrome/Edge 80+
- Firefox 75+
- Safari 13+
- Mobile browsers (iOS Safari, Chrome Mobile)

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🌊 About ShoreSquad

ShoreSquad was created to make beach cleanups more social, organized, and fun. By combining weather tracking, interactive maps, and social features, we're making it easier than ever for young people to coordinate environmental action and build communities around ocean conservation.

**Together, we can keep our shores clean! 🏖️✨**

---

*Built with 💙 for our oceans*