# FitTracker - Comprehensive Fitness Tracking Application

A full-stack fitness tracking application built with React, TypeScript, FastAPI, and PostgreSQL. Track workouts, nutrition, and monitor your fitness progress with beautiful analytics and a modern interface.

## 🚀 Features

### Core Features
- **User Authentication**: Secure JWT-based authentication with registration and login
- **Workout Logging**: Track exercises, sets, reps, and weights with progress over time
- **Nutrition Tracking**: Log meals, calories, and macronutrients with goal monitoring
- **Progress Analytics**: Visual charts and statistics for workouts and nutrition
- **Exercise Library**: Built-in exercise database with instructions and categories
- **Responsive Design**: Optimized for mobile, tablet, and desktop devices
- **Dark Mode**: Toggle between light and dark themes

### Advanced Features
- **Goal Setting**: Customizable calorie, macro, and workout goals
- **Progress Visualization**: Interactive charts for tracking improvements
- **Meal Planning**: Create and save meal templates
- **Data Export**: Export your fitness data as JSON
- **Settings Management**: Comprehensive user preferences and account settings

## 🛠️ Tech Stack

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **Lucide React** for icons
- **Custom SVG Charts** for data visualization
- **Responsive Design** with mobile-first approach

### Backend
- **FastAPI** with Python 3.11+
- **PostgreSQL** database
- **SQLAlchemy** ORM
- **JWT Authentication** with bcrypt password hashing
- **Pydantic** for data validation
- **CORS** enabled for frontend integration

## 🏃‍♂️ Quick Start

### Prerequisites
- Node.js 18+ and npm
- Python 3.11+
- PostgreSQL 13+
- Docker (optional)

### Frontend Setup

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:5173`

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your database credentials
```

5. Set up PostgreSQL database:
```sql
CREATE DATABASE fittracker;
CREATE USER fittracker WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE fittracker TO fittracker;
```

6. Run the API server:
```bash
python main.py
```

The API will be available at `http://localhost:8000`

7. Seed the database with sample data:
```bash
python seed_data.py
```

### Docker Setup (Alternative)

1. Navigate to the backend directory:
```bash
cd backend
```

2. Start with Docker Compose:
```bash
docker-compose up -d
```

This will start both PostgreSQL and the API server.

## 📱 Usage

### Getting Started
1. Visit the landing page and click "Get Started"
2. Register a new account or login with existing credentials
3. Set your fitness goals in the Settings page
4. Start logging workouts and meals!

### Logging Workouts
1. Navigate to the Workouts section
2. Click "Add Workout"
3. Select exercises from the built-in library
4. Log sets, reps, and weights
5. Track your progress over time

### Tracking Nutrition
1. Go to the Nutrition section
2. Click "Add Meal"
3. Search and add foods to your meal
4. Monitor your daily calorie and macro intake
5. View progress against your goals

### Viewing Progress
1. Check the Dashboard for daily overview
2. Visit the Progress section for detailed analytics
3. View workout and nutrition trends over time
4. Track achievements and milestones

## 🎨 Design Features

- **Modern UI**: Clean, professional interface with subtle animations
- **Color System**: Consistent blue/emerald theme with proper contrast
- **Typography**: Clear hierarchy with optimal readability
- **Responsive Layout**: Seamless experience across all devices
- **Interactive Charts**: Custom SVG-based progress visualization
- **Micro-interactions**: Hover states and smooth transitions

## 🔧 API Endpoints

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - User login
- `GET /auth/me` - Get current user info

### Workouts
- `GET /workouts` - Get user workouts
- `POST /workouts` - Create new workout

### Nutrition
- `GET /meals` - Get user meals
- `POST /meals` - Create new meal
- `GET /foods` - Get food database

### Data
- `GET /exercises` - Get exercise library

## 🚀 Deployment

### Frontend Deployment
The frontend can be deployed to any static hosting service:

```bash
npm run build
# Deploy the dist/ folder to your hosting service
```

### Backend Deployment
The FastAPI backend can be deployed to any cloud provider:

1. Set up a PostgreSQL database
2. Configure environment variables
3. Deploy using Docker or directly with Python

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Exercise data and nutrition information from various fitness databases
- Icons provided by Lucide React
- Stock photos from Pexels
- Inspiration from leading fitness tracking applications

---

**FitTracker** - Transform your fitness journey with comprehensive tracking and beautiful analytics! 💪