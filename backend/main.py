from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import create_engine, Column, Integer, String, DateTime, Float, Text, Boolean, ForeignKey
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session, relationship
from sqlalchemy.dialects.postgresql import UUID
from pydantic import BaseModel, EmailStr
from datetime import datetime, timedelta
from typing import List, Optional
import jwt
import bcrypt
import uuid
import os
from dotenv import load_dotenv

load_dotenv()

# Database configuration
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://fittracker:fittracker123@localhost/fittracker")
SECRET_KEY = os.getenv("SECRET_KEY", "your-secret-key-here")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# Database Models
class User(Base):
    __tablename__ = "users"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=False)
    hashed_password = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    is_active = Column(Boolean, default=True)
    
    # Goals
    calorie_goal = Column(Integer, default=2000)
    protein_goal = Column(Integer, default=150)
    carbs_goal = Column(Integer, default=200)
    fat_goal = Column(Integer, default=70)
    weekly_workout_goal = Column(Integer, default=4)
    
    # Preferences
    dark_mode = Column(Boolean, default=False)
    units = Column(String, default="metric")
    
    # Relationships
    workouts = relationship("Workout", back_populates="user")
    meals = relationship("Meal", back_populates="user")
    progress_data = relationship("ProgressData", back_populates="user")

class Exercise(Base):
    __tablename__ = "exercises"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String, nullable=False)
    category = Column(String, nullable=False)
    muscle_groups = Column(Text)  # JSON string
    instructions = Column(Text)
    difficulty = Column(String, default="beginner")
    created_at = Column(DateTime, default=datetime.utcnow)

class Workout(Base):
    __tablename__ = "workouts"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    name = Column(String, nullable=False)
    date = Column(DateTime, nullable=False)
    duration = Column(Integer, nullable=False)  # minutes
    notes = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    user = relationship("User", back_populates="workouts")
    exercises = relationship("WorkoutExercise", back_populates="workout")

class WorkoutExercise(Base):
    __tablename__ = "workout_exercises"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    workout_id = Column(UUID(as_uuid=True), ForeignKey("workouts.id"), nullable=False)
    exercise_id = Column(UUID(as_uuid=True), ForeignKey("exercises.id"), nullable=False)
    exercise_name = Column(String, nullable=False)
    notes = Column(Text)
    
    workout = relationship("Workout", back_populates="exercises")
    sets = relationship("WorkoutSet", back_populates="workout_exercise")

class WorkoutSet(Base):
    __tablename__ = "workout_sets"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    workout_exercise_id = Column(UUID(as_uuid=True), ForeignKey("workout_exercises.id"), nullable=False)
    reps = Column(Integer, nullable=False)
    weight = Column(Float, nullable=False)
    rest_time = Column(Integer)  # seconds
    
    workout_exercise = relationship("WorkoutExercise", back_populates="sets")

class Food(Base):
    __tablename__ = "foods"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String, nullable=False)
    calories = Column(Float, nullable=False)
    protein = Column(Float, nullable=False)
    carbs = Column(Float, nullable=False)
    fat = Column(Float, nullable=False)
    serving_size = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

class Meal(Base):
    __tablename__ = "meals"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    date = Column(DateTime, nullable=False)
    meal_type = Column(String, nullable=False)  # breakfast, lunch, dinner, snack
    notes = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    user = relationship("User", back_populates="meals")
    entries = relationship("MealEntry", back_populates="meal")

class MealEntry(Base):
    __tablename__ = "meal_entries"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    meal_id = Column(UUID(as_uuid=True), ForeignKey("meals.id"), nullable=False)
    food_id = Column(UUID(as_uuid=True), ForeignKey("foods.id"), nullable=False)
    food_name = Column(String, nullable=False)
    quantity = Column(Float, nullable=False)
    calories = Column(Float, nullable=False)
    protein = Column(Float, nullable=False)
    carbs = Column(Float, nullable=False)
    fat = Column(Float, nullable=False)
    
    meal = relationship("Meal", back_populates="entries")

class ProgressData(Base):
    __tablename__ = "progress_data"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    date = Column(DateTime, nullable=False)
    weight = Column(Float)
    body_fat = Column(Float)
    chest = Column(Float)
    waist = Column(Float)
    hips = Column(Float)
    arms = Column(Float)
    thighs = Column(Float)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    user = relationship("User", back_populates="progress_data")

# Create tables
Base.metadata.create_all(bind=engine)

# Pydantic models
class UserCreate(BaseModel):
    email: EmailStr
    name: str
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    created_at: datetime
    calorie_goal: int
    protein_goal: int
    carbs_goal: int
    fat_goal: int
    weekly_workout_goal: int
    dark_mode: bool
    units: str

class Token(BaseModel):
    access_token: str
    token_type: str

class WorkoutCreate(BaseModel):
    name: str
    date: datetime
    duration: int
    notes: Optional[str] = None
    exercises: List[dict]

class MealCreate(BaseModel):
    date: datetime
    meal_type: str
    notes: Optional[str] = None
    entries: List[dict]

# FastAPI app
app = FastAPI(title="FitTracker API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Security
security = HTTPBearer()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security), db: Session = Depends(get_db)):
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid token")
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    user = db.query(User).filter(User.id == user_id).first()
    if user is None:
        raise HTTPException(status_code=401, detail="User not found")
    return user

# Routes
@app.post("/auth/register", response_model=Token)
async def register(user_data: UserCreate, db: Session = Depends(get_db)):
    # Check if user exists
    existing_user = db.query(User).filter(User.email == user_data.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create new user
    hashed_password = hash_password(user_data.password)
    user = User(
        email=user_data.email,
        name=user_data.name,
        hashed_password=hashed_password
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    
    # Create access token
    access_token = create_access_token(data={"sub": str(user.id)})
    return {"access_token": access_token, "token_type": "bearer"}

@app.post("/auth/login", response_model=Token)
async def login(user_data: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == user_data.email).first()
    if not user or not verify_password(user_data.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    access_token = create_access_token(data={"sub": str(user.id)})
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/auth/me", response_model=UserResponse)
async def get_current_user_info(current_user: User = Depends(get_current_user)):
    return UserResponse(
        id=str(current_user.id),
        email=current_user.email,
        name=current_user.name,
        created_at=current_user.created_at,
        calorie_goal=current_user.calorie_goal,
        protein_goal=current_user.protein_goal,
        carbs_goal=current_user.carbs_goal,
        fat_goal=current_user.fat_goal,
        weekly_workout_goal=current_user.weekly_workout_goal,
        dark_mode=current_user.dark_mode,
        units=current_user.units
    )

@app.get("/exercises")
async def get_exercises(db: Session = Depends(get_db)):
    exercises = db.query(Exercise).all()
    return exercises

@app.post("/workouts")
async def create_workout(workout_data: WorkoutCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    workout = Workout(
        user_id=current_user.id,
        name=workout_data.name,
        date=workout_data.date,
        duration=workout_data.duration,
        notes=workout_data.notes
    )
    db.add(workout)
    db.commit()
    db.refresh(workout)
    
    # Add exercises
    for exercise_data in workout_data.exercises:
        workout_exercise = WorkoutExercise(
            workout_id=workout.id,
            exercise_id=exercise_data.get("exerciseId"),
            exercise_name=exercise_data.get("exerciseName"),
            notes=exercise_data.get("notes")
        )
        db.add(workout_exercise)
        db.commit()
        db.refresh(workout_exercise)
        
        # Add sets
        for set_data in exercise_data.get("sets", []):
            workout_set = WorkoutSet(
                workout_exercise_id=workout_exercise.id,
                reps=set_data.get("reps"),
                weight=set_data.get("weight"),
                rest_time=set_data.get("restTime")
            )
            db.add(workout_set)
    
    db.commit()
    return {"message": "Workout created successfully", "id": str(workout.id)}

@app.get("/workouts")
async def get_workouts(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    workouts = db.query(Workout).filter(Workout.user_id == current_user.id).all()
    return workouts

@app.post("/meals")
async def create_meal(meal_data: MealCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    meal = Meal(
        user_id=current_user.id,
        date=meal_data.date,
        meal_type=meal_data.meal_type,
        notes=meal_data.notes
    )
    db.add(meal)
    db.commit()
    db.refresh(meal)
    
    # Add entries
    for entry_data in meal_data.entries:
        meal_entry = MealEntry(
            meal_id=meal.id,
            food_id=entry_data.get("foodId"),
            food_name=entry_data.get("foodName"),
            quantity=entry_data.get("quantity"),
            calories=entry_data.get("calories"),
            protein=entry_data.get("protein"),
            carbs=entry_data.get("carbs"),
            fat=entry_data.get("fat")
        )
        db.add(meal_entry)
    
    db.commit()
    return {"message": "Meal created successfully", "id": str(meal.id)}

@app.get("/meals")
async def get_meals(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    meals = db.query(Meal).filter(Meal.user_id == current_user.id).all()
    return meals

@app.get("/foods")
async def get_foods(db: Session = Depends(get_db)):
    foods = db.query(Food).all()
    return foods

@app.get("/")
async def root():
    return {"message": "FitTracker API is running!"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)