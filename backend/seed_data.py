from sqlalchemy.orm import Session
from main import SessionLocal, Exercise, Food
import json

def seed_exercises():
    db = SessionLocal()
    
    exercises_data = [
        {
            "name": "Bench Press",
            "category": "Chest",
            "muscle_groups": json.dumps(["Chest", "Triceps", "Shoulders"]),
            "instructions": "Lie on bench, grip bar slightly wider than shoulders, lower to chest, press up.",
            "difficulty": "intermediate"
        },
        {
            "name": "Incline Bench Press",
            "category": "Chest",
            "muscle_groups": json.dumps(["Chest", "Triceps", "Shoulders"]),
            "instructions": "Place the bench at an angle of 35-45 degree and Lie on bench, grip bar slightly wider than shoulders, lower to chest, press up.",
            "difficulty": "intermediate"
        },
        {
            "name": "Squat",
            "category": "Legs",
            "muscle_groups": json.dumps(["Quadriceps", "Glutes", "Core"]),
            "instructions": "Stand with feet shoulder-width apart, lower hips back and down, drive through heels to stand.",
            "difficulty": "beginner"
        },
        {
            "name": "Deadlift",
            "category": "Back",
            "muscle_groups": json.dumps(["Hamstrings", "Glutes", "Lower Back"]),
            "instructions": "Stand with feet hip-width apart, grip bar, lift by extending hips and knees.",
            "difficulty": "advanced"
        },
        {
            "name": "Pull-ups",
            "category": "Back",
            "muscle_groups": json.dumps(["Lats", "Biceps", "Rhomboids"]),
            "instructions": "Hang from bar with palms facing away, pull body up until chin clears bar.",
            "difficulty": "intermediate"
        },
        {
            "name": "Push-ups",
            "category": "Chest",
            "muscle_groups": json.dumps(["Chest", "Triceps", "Core"]),
            "instructions": "Start in plank position, lower body to ground, push back up.",
            "difficulty": "beginner"
        },
        {
            "name": "Overhead Press",
            "category": "Shoulders",
            "muscle_groups": json.dumps(["Shoulders", "Triceps", "Core"]),
            "instructions": "Stand with feet shoulder-width apart, press weight overhead from shoulder level.",
            "difficulty": "intermediate"
        }
    ]
    
    for exercise_data in exercises_data:
        exercise = Exercise(**exercise_data)
        db.add(exercise)
    
    db.commit()
    db.close()

def seed_foods():
    db = SessionLocal()
    
    foods_data = [
        {
            "name": "Chicken Breast",
            "calories": 165,
            "protein": 31,
            "carbs": 0,
            "fat": 3.6,
            "serving_size": "100g"
        },
        {
            "name": "White Rice",
            "calories": 130,
            "protein": 2.7,
            "carbs": 28,
            "fat": 0.3,
            "serving_size": "100g"
        },
        {
            "name": "Banana",
            "calories": 89,
            "protein": 1.1,
            "carbs": 23,
            "fat": 0.3,
            "serving_size": "1 medium"
        },
        {
            "name": "Greek Yogurt",
            "calories": 59,
            "protein": 10,
            "carbs": 3.6,
            "fat": 0.4,
            "serving_size": "100g"
        },
        {
            "name": "Oats",
            "calories": 389,
            "protein": 16.9,
            "carbs": 66.3,
            "fat": 6.9,
            "serving_size": "100g"
        },
        {
            "name": "Salmon",
            "calories": 208,
            "protein": 25.4,
            "carbs": 0,
            "fat": 12.4,
            "serving_size": "100g"
        },
        {
            "name": "Broccoli",
            "calories": 34,
            "protein": 2.8,
            "carbs": 7,
            "fat": 0.4,
            "serving_size": "100g"
        },
        {
            "name": "Sweet Potato",
            "calories": 86,
            "protein": 1.6,
            "carbs": 20.1,
            "fat": 0.1,
            "serving_size": "100g"
        }
    ]
    
    for food_data in foods_data:
        food = Food(**food_data)
        db.add(food)
    
    db.commit()
    db.close()

if __name__ == "__main__":
    print("Seeding exercises...")
    seed_exercises()
    print("Seeding foods...")
    seed_foods()
    print("Seeding complete!")