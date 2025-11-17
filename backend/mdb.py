# from fastapi import FastAPI, HTTPException
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, HttpUrl, Field
from typing import List, Optional, Dict
from datetime import datetime
from bson import ObjectId

# app = FastAPI()

# MongoDB connection
MONGO_URL = "mongodb://localhost:27017"
client = AsyncIOMotorClient(MONGO_URL)
db = client.mydatabase
collection_user = db.users

collectiosn_normal_user = db.normal_users
collection_creators = db.creators
collection_organizations = db.organizations
collection_students = db.students
collection_instructors = db.instructors

collection_courses = db.bx_courses
collection_quiz = db.bx_quiz

collection_posts = db.bx_posts

collection_tests = db.bx_tests
collection_tests_score = db.bx_tests_score

class SubscriberData(BaseModel):
    c_id: str
    subType: str

class User(BaseModel):
    c_id: str
    name: str
    email: str
    subType: str            #t0(free), t1, t2, t3
    userType: str           #user, creator, organization(student, instructor, manager)
    organization: str       #organizaiton, none
    organization_id: str    


class OrganizationModel(BaseModel):
    organization_id: str
    organization_name: str
    organization_industry: str
    organization_size: str
    organization_web_url: str = ""
    organization_description: str = ""
    
    admin_id: str
    admin_fullName: str
    admin_phone_number: str
    admin_email: str

    organization_student_join_key: str
    organization_instructor_join_key: str
    student_ids: List[str] = []
    instructor_ids: List[str] = []
    created_at: str


# Optional helper for MongoDB ObjectId
class PyObjectId(ObjectId):
    @classmethod
    def __get_validators__(cls):
        yield cls.validate
    
    @classmethod
    def validate(cls, v):
        if not ObjectId.is_valid(v):
            raise ValueError("Invalid ObjectId")
        return ObjectId(v)




class Question(BaseModel):
    question: str
    options: Dict[str, str]  # e.g., {"A": "extends", "B": "implements", ...}
    answer: str              # e.g., "A"
    
# Model for a quiz (collection of questions)
class Quiz(BaseModel):
    quiz_id: str = Field(default_factory=lambda: str(ObjectId()))
    quiz_user_id: str
    title: str
    created_at: datetime = Field(default_factory=datetime.utcnow)
    questions: List[Question]
    

class NormalUserCourseData(BaseModel):
    courses_claimed: List[HttpUrl]
    completed_courses: List[HttpUrl]

class NormalUserQuizData(BaseModel):
    quiz_taken: List[str]

class NormalUser(BaseModel):
    c_id: str
    name: str
    email: str
    subType: str
    quizzes: List[Quiz] = Field(default_factory=list)
    








#COURSES

class Ratings(BaseModel):
    average: float = 0.0
    count: int = 0


class Lesson(BaseModel):
    title: str
    video_url: HttpUrl
    duration: Optional[int] = None  # in seconds

class Section(BaseModel):
    title: str
    lessons: List[Lesson]

class bx_Courses(BaseModel):
    id: int
    title: str
    description: Optional[str] = None
    category: Optional[str] = None
    tags: Optional[List[str]] = []
    thumbnail_url: Optional[HttpUrl] = None
    language: Optional[str] = "English"
    level: Optional[str] = "Beginner"  # Beginner | Intermediate | Advanced
    price: float = 0.0
    is_free: bool = False
    published: bool = False
    total_duration: Optional[int] = 0
    total_lessons: Optional[int] = 0
    ratings: Ratings = Ratings()

    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    published_at: Optional[datetime] = None