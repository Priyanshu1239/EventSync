# useProof - Real-time Website Analytics SaaS

A comprehensive analytics platform that allows you to track user behavior on your websites in real-time. Built with Node.js, Express, React, MongoDB, and Redis.

## Features

- 🔐 **User Authentication** - Secure JWT-based authentication system
- 🌐 **Website Management** - Add and manage multiple websites
- 📊 **Real-time Analytics** - Track page views, clicks, form submissions, and errors
- 📈 **Dashboard** - Beautiful dashboard with analytics overview
- 🔔 **Real-time Updates** - WebSocket-powered real-time event streaming
- 📱 **Responsive Design** - Mobile-friendly React frontend
- 🚀 **Easy Integration** - Simple JavaScript snippet for website integration

## Tech Stack

### Backend
- Node.js & Express.js
- MongoDB with Mongoose
- Redis for real-time pub/sub
- JWT for authentication
- WebSocket for real-time updates

### Frontend
- React 19 with Vite
- React Router for navigation
- React Context for state management
- Tailwind CSS for styling
- Recharts for data visualization
- Lucide React for icons

## Quick Start

### Prerequisites
- Node.js (v18 or higher)
- MongoDB
- Redis
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd useProof
   ```

2. **Setup Backend**
   ```bash
   cd backend
   npm install
   
   # Copy environment file
   cp .env.example .env
   
   # Edit .env with your configuration
   # Set MONGODB_URI, REDIS_URL, JWT secrets, etc.
   ```

3. **Setup Frontend**
   ```bash
   cd ../frontend/useProof
   npm install
   ```

4. **Start Services**
   ```bash
   # Start MongoDB and Redis (make sure they're running)
   
   # Start backend (from backend directory)
   npm run dev
   
   # Start frontend (from frontend/useProof directory)
   npm run dev
   ```

5. **Access the Application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:8000

## Usage

### 1. Create an Account
- Visit http://localhost:5173/register
- Create a new account with username, email, and password

### 2. Add Your Website
- Go to the "Sites" section in the dashboard
- Click "Add Website" and enter your domain
- Copy the generated API key

### 3. Integrate Tracking Code
Add this code to your website's `<head>` section:

```html
<script>
  (function() {
    const script = document.createElement('script');
    script.src = 'http://localhost:8000/tracking.js';
    script.setAttribute('data-api-key', 'YOUR_API_KEY_HERE');
    document.head.appendChild(script);
  })();
</script>
```

### 4. View Analytics
- Visit your dashboard to see real-time analytics
- View detailed analytics for each website
- Monitor events, page views, and user interactions

## API Endpoints

### Authentication
- `POST /api/v1/users/register` - User registration
- `POST /api/v1/users/login` - User login
- `POST /api/v1/users/logout` - User logout

### Websites
- `GET /api/v1/sites` - Get user's websites
- `POST /api/v1/sites` - Create new website
- `PUT /api/v1/sites/:id` - Update website
- `DELETE /api/v1/sites/:id` - Delete website

### Events
- `POST /api/v1/events/track` - Track event (public endpoint)
- `GET /api/v1/events/sites/:id/events` - Get site events
- `GET /api/v1/events/sites/:id/analytics` - Get site analytics

## Tracking Events

The tracking script automatically tracks:
- Page views
- Link clicks
- Form submissions
- JavaScript errors

You can also track custom events:

```javascript
// Track custom event
window.useProof.track('custom_event', 'Event message', {
  custom_data: 'value'
});

// Track page view manually
window.useProof.page();

// Identify user
window.useProof.identify('user123', {
  name: 'John Doe',
  email: 'john@example.com'
});
```

## Development

### Project Structure
```
useProof/
├── backend/
│   ├── controllers/     # Route controllers
│   ├── models/         # MongoDB models
│   ├── routes/         # API routes
│   ├── middleware/     # Custom middleware
│   ├── utils/          # Utility functions
│   ├── public/         # Static files (tracking script)
│   └── db/            # Database connections
├── frontend/
│   └── useProof/      # React application
│       ├── src/
│       │   ├── components/  # Reusable components
│       │   ├── pages/      # Page components
│       │   ├── contexts/   # React contexts
│       │   └── App.jsx     # Main app component
└── README.md
```

### Environment Variables

Create a `.env` file in the backend directory:

```env
MONGODB_URI=mongodb://localhost:27017/useproof
REDIS_URL=redis://localhost:6379
ACCESS_TOKEN_SECRET=your_jwt_secret
REFRESH_TOKEN_SECRET=your_refresh_secret
PORT=8000
CORS_ORIGIN=http://localhost:5173
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support, email your-email@example.com or create an issue in the GitHub repository.

## Roadmap

- [ ] Real-time visitor counter
- [ ] Advanced charts and visualizations
- [ ] Funnel analysis
- [ ] Heatmaps
- [ ] Session recordings
- [ ] Email reports
- [ ] Team collaboration
- [ ] API rate limiting
- [ ] Payment integration
