from fastapi import FastAPI, Depends, HTTPException, status, File, UploadFile, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi_clerk_auth import ClerkConfig, ClerkHTTPBearer, HTTPAuthorizationCredentials
from fastapi.responses import JSONResponse
from fastapi.encoders import jsonable_encoder
import os
from dotenv import load_dotenv
from pydantic import BaseModel
from fastapi.staticfiles import StaticFiles

from genKey import generate_join_key
from mdb import *
import json
import shutil
from pathlib import Path
import uuid

load_dotenv()

app = FastAPI()

# Configure CORS for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],          # Allow any origin
    allow_credentials=True,       # Cookies / auth headers allowed
    allow_methods=["*"],          # Allow all HTTP methods
    allow_headers=["*"],          # Allow all headers
)

# Initialize Clerk configuration
clerk_config = ClerkConfig(
    jwks_url=os.getenv("CLERK_JWKS_URL"),
    add_state=True  # Adds auth data to request.state
)

clerk_auth_guard = ClerkHTTPBearer(config=clerk_config)

@app.get("/")
async def root():
    return {"message": "FastAPI with Clerk Auth"}


class Item(BaseModel):
    name: str
    value: int

class SubscriptionData(BaseModel):
    type: str
    razorpay_payment_id: str | None = None
    razorpay_order_id: str | None = None
    razorpay_signature: str | None = None
    
@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/items")
def create_item(item: Item):
    return {"ok": True, "item": item}


@app.get("/api/protected")
async def protected_route(
    credentials: HTTPAuthorizationCredentials = Depends(clerk_auth_guard)
):
    """Protected route requiring authentication"""
    user_id = credentials.decoded.get("sub")  # Clerk user ID
    return {
        "message": "Access granted",
        "user_id": user_id,
        "user_data": credentials.decoded
    }

@app.get("/api/getUserType")
async def protected_route(
    credentials: HTTPAuthorizationCredentials = Depends(clerk_auth_guard)
):
    """Protected route requiring authentication"""
    user_id = credentials.decoded.get("sub")  # Clerk user ID
    user = await collection_user.find_one({"c_id": user_id})
    if user:
        return {
            "type": user["userType"]
        }
    else:
        return {
            "type": "none"
        }
    # return {
    #     "message": "Access granted",
    #     "user_id": user_id,
    #     "user_data": credentials.decoded
    # }




@app.post("/api/join")
async def protected_route(
    user: User,
    credentials: HTTPAuthorizationCredentials = Depends(clerk_auth_guard) 
):
    """Protected route requiring authentication"""
    user_id = credentials.decoded.get("sub")  # Clerk user ID

    try:
        u = user.dict()
        u['c_id'] = str(user_id)
        result = await collection_user.insert_one(u)
        
        return {
            "message": "Joined"
        }
    except:
        return{
            "message": "Failed To Join"
        }
    # return {
    #     "message": "Access granted",
    #     "user_id": user_id,
    #     "user_data": credentials.decoded
    # }

class JoinOrg(BaseModel):
    c_id: str
    name: str
    email: str
    organization_join_key: str   

@app.post("/api/join-organization")
async def protected_route(
    user: JoinOrg,
    credentials: HTTPAuthorizationCredentials = Depends(clerk_auth_guard) 
):
    """Protected route requiring authentication"""
    user_id = credentials.decoded.get("sub")  # Clerk user ID

    try:
        j = user.dict()
        j['c_id'] = str(user_id)
        _key:str = j['organization_join_key']
        print(_key)
        print(1)
        if _key.lower().startswith("std"):
            org = await collection_organizations.find_one({"organization_student_join_key": _key})
            u_type = "organization_std"
            print(2)
            print(org)

        elif _key.lower().startswith("ins"):
            org = await collection_organizations.find_one({"organization_instructor_join_key": _key})
            u_type = "organization_inst"
            print(3)

        else:
            return {
                "message": "Wrong Join Key"
            }
        if org:
            print(4)
            u = {
                "c_id": user_id,
                "name": j['name'],
                "email": j['email'],
                "subType":"t0",
                "userType":u_type,
                "organization":org["organization_name"],
                "organization_id":org['organization_id'],
            }

            result = await collection_user.insert_one(u)

            # Now update the `organizations` collection to add the `user_id` to the `student_ids` array
            update_result = await db.organizations.update_one(
                {"organization_student_join_key": _key},  # Find the org based on the join key
                {"$push": {"student_ids": user_id}}       # Add the user_id to the `student_ids` array
            )

            return {
                "message": "Joined"
            }
        
        else:
            return {
                "message": "Wrong Join Key"
            }

        
    except:
        return{
            "message": "Failed To Join"
        }

@app.post("/api/create-organization")
async def protected_route(
    orgModel: OrganizationModel,
    credentials: HTTPAuthorizationCredentials = Depends(clerk_auth_guard) 
):
    """Protected route requiring authentication"""
    user_id = credentials.decoded.get("sub")  # Clerk user ID
    print(orgModel)
    try:
        o = orgModel.dict()
        o['admin_id'] = str(user_id)
        o['organization_id'] = generate_join_key("ORG")
        o['organization_student_join_key'] = generate_join_key("STD")
        o['organization_instructor_join_key'] = generate_join_key("INS")
        o['student_ids'] = []
        o['instructor_ids'] = []
        o['created_at'] = datetime.now()

        u = {
            "c_id": o['admin_id'],
            "name": o['admin_fullName'],
            "email": o['admin_email'],
            "subType":"t0",
            "userType":"organization_admin",
            "organization":o["organization_name"],
            "organization_id":o['organization_id'],
        }

        result = await collection_user.insert_one(u)

        o_res = await collection_organizations.insert_one(o)
        
            

        return {
                "message": "Joined"
            }

    except:
        return{
            "message": "Failed To Join"
        }


@app.get("/api/getOrganizationKeys")
async def get_user_profile(
    credentials: HTTPAuthorizationCredentials = Depends(clerk_auth_guard)
):
    """Get authenticated user profile"""
    user_id = credentials.decoded.get("sub")

    org = await collection_organizations.find_one({"admin_id": user_id})
    
    if org:
        # Fetch user data from your database using user_id
        return {
            "sjk": org["organization_student_join_key"],
            "ijk": org["organization_instructor_join_key"],
            "x": 1,
        }
    else:
        return {
            "x": 0,
            "message": "failed to server"
        }


@app.get("/api/getOrganizationDashboardData")
async def get_org_dashboard_data(
    credentials: HTTPAuthorizationCredentials = Depends(clerk_auth_guard)
):
    """Get authenticated user profile"""
    user_id = credentials.decoded.get("sub")

    org = await collection_organizations.find_one({"admin_id": user_id})
    
    if org:
        # Fetch user data from your database using user_id
        return {
            "x": 1,
            "num_students": len(org["student_ids"]),
            "num_instructors": len(org["instructor_ids"]),
        }
    else:
        return {
            "x": 0,
            "message": "failed to server"
        }


@app.get("/api/getOrganizationStudents")
async def get_org_dashboard_data(
    credentials: HTTPAuthorizationCredentials = Depends(clerk_auth_guard)
):
    """Get authenticated user profile"""
    user_id = credentials.decoded.get("sub")

    org = await collection_organizations.find_one({"admin_id": user_id})
    
    if org:
        # Fetch user data from your database using user_id
        l_s: list = org["student_ids"]
        data = []
        i=1
        for id in l_s:
            std = await collection_user.find_one({"c_id": id})
            d = {
                "id": i,
                "c_id": id,
                "name": std["name"],
                "email": std["email"],
                "specialty": "C++",
                "bio": "some bio",
                "image": "/test.png",
                "status": "active"
            }
            data.append(d)
            i+=1
            
        return {
            "x": 1,
            "dataList": data,
        }
    else:
        return {
            "x": 0,
            "message": "failed to server"
        }


@app.post("/api/subscribe")
async def protected_route(
    subData: SubscriptionData,
    credentials: HTTPAuthorizationCredentials = Depends(clerk_auth_guard) 
):
    """Protected route requiring authentication"""
    user_id = credentials.decoded.get("sub")  # Clerk user ID

    try:
        result = collection_user.update_one(
            {"c_id": user_id},
            {
                "$set":{
                    "subType": subData.type
                }
            }
        )

        return {
            "message": "Access granted",
            "user_id": user_id
        }

    except:
        return {
            "message": "failed",
        }


@app.get("/api/isSubscribed")
async def protected_route(
    credentials: HTTPAuthorizationCredentials = Depends(clerk_auth_guard) 
):
    """Protected route requiring authentication"""
    user_id = credentials.decoded.get("sub")  # Clerk user ID

    try:
        result = await collection_user.find_one(
            {"c_id": user_id}
        )
        isSub=False
        print(result["subType"])
        if result:
            if result["subType"]!="t0":
                isSub=True

        return {
            "message": "Success",
            "isSub": isSub
        }

    except:
        return {
            "message": "failed",
            "isSub": False
        }



@app.get("/api/user/profile")
async def get_user_profile(
    credentials: HTTPAuthorizationCredentials = Depends(clerk_auth_guard)
):
    """Get authenticated user profile"""
    user_id = credentials.decoded.get("sub")
    email = credentials.decoded.get("email")
    
    # Fetch user data from your database using user_id
    return {
        "user_id": user_id,
        "email": email
    }



def require_role(required_role: str):
    """Dependency factory for role-based access control"""
    def role_checker(
        credentials: HTTPAuthorizationCredentials = Depends(clerk_auth_guard)
    ):
        if not credentials:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Not authenticated"
            )
        
        # Get roles from Clerk metadata
        user_roles = credentials.decoded.get("org_role") or \
                     credentials.decoded.get("public_metadata", {}).get("role", [])
        
        if required_role not in str(user_roles):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Role '{required_role}' required"
            )
        
        return credentials
    
    return role_checker



####################UPLOAD#####################
# Models
class CourseBasicData(BaseModel):
    courseType: str
    courseTitle: str
    courseCategory: str
    completionTime: str
    courseDescription: str
    courseLevel: str
    targetAudience: List[str]
    prerequisites: List[str]
    learningObjectives: List[str]

class SectionStructure(BaseModel):
    id: int
    moduleId: int
    title: str
    writtenContent: str
    hasVideo: bool
    hasPresentation: bool

class ModuleStructure(BaseModel):
    id: int
    title: str
    sections: List[SectionStructure]

# File storage configuration
UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)
VIDEO_DIR = UPLOAD_DIR / "videos"
VIDEO_DIR.mkdir(exist_ok=True)
PRESENTATION_DIR = UPLOAD_DIR / "presentations"
PRESENTATION_DIR.mkdir(exist_ok=True)

UPLOAD_FOLDER = os.path.join(os.getcwd(), "uploads")
app.mount("/uploads", StaticFiles(directory=UPLOAD_FOLDER), name="uploads")

# Helper function to save uploaded files
async def save_upload_file(upload_file: UploadFile, destination: Path) -> str:
    """Save uploaded file and return the file path."""
    file_extension = os.path.splitext(upload_file.filename)[1]
    unique_filename = f"{uuid.uuid4()}{file_extension}"
    file_path = destination / unique_filename
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(upload_file.file, buffer)
    
    return str(file_path)


@app.post("/api/courses/create")
async def create_course(
    courseData: str = Form(...),
    moduleStructure: str = Form(...),
    credentials: HTTPAuthorizationCredentials = Depends(clerk_auth_guard)
):
    """
    Create a new course with video and presentation files.
    Stores course data in MongoDB and files in the file system.
    """
    try:
        # Extract user_id from Clerk token
        import jwt
        token = credentials.credentials
        decoded = jwt.decode(token, options={"verify_signature": False})
        user_id = decoded.get("sub")
        
        if not user_id:
            raise HTTPException(status_code=401, detail="User ID not found in token")
        
        # Parse JSON data
        course_data = json.loads(courseData)
        module_structure = json.loads(moduleStructure)
        
        # Process uploaded files from the request
        from fastapi import Request
        from starlette.requests import Request as StarletteRequest
        
        # Create file storage structure for this course
        course_id = str(uuid.uuid4())
        course_video_dir = VIDEO_DIR / course_id
        course_presentation_dir = PRESENTATION_DIR / course_id
        course_video_dir.mkdir(exist_ok=True)
        course_presentation_dir.mkdir(exist_ok=True)
        
        # Build the complete course document
        course_document = {
            "course_id": course_id,
            "user_id": user_id,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
            "status": "pending_approval",
            
            # Course basic info
            "course_type": course_data.get("courseType"),
            "course_title": course_data.get("courseTitle"),
            "course_category": course_data.get("courseCategory"),
            "completion_time": course_data.get("completionTime"),
            
            # Course details
            "course_description": course_data.get("courseDescription"),
            "course_level": course_data.get("courseLevel"),
            "target_audience": course_data.get("targetAudience", []),
            "prerequisites": course_data.get("prerequisites", []),
            "learning_objectives": course_data.get("learningObjectives", []),
            
            # Module structure
            "modules": module_structure
        }
        
        # Insert into MongoDB
        result = await collection_courses.insert_one(course_document)
        
        return {
            "success": True,
            "course_id": course_id,
            "message": "Course created successfully",
            "inserted_id": str(result.inserted_id)
        }
        
    except json.JSONDecodeError as e:
        raise HTTPException(status_code=400, detail=f"Invalid JSON data: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creating course: {str(e)}")


@app.post("/api/courses/upload-files/{course_id}")
async def upload_course_files(
    course_id: str,
    files: List[UploadFile] = File(...),
    credentials: HTTPAuthorizationCredentials = Depends(clerk_auth_guard)
):
    """
    Upload video and presentation files for a course.
    File names should follow the pattern: video_{moduleId}_{sectionId} or presentation_{moduleId}_{sectionId}
    """
    try:
        # Extract user_id
        import jwt
        token = credentials.credentials
        decoded = jwt.decode(token, options={"verify_signature": False})
        user_id = decoded.get("sub")
        
        # Verify course belongs to user
        course = await collection_courses.find_one({"course_id": course_id, "user_id": user_id})
        if not course:
            raise HTTPException(status_code=404, detail="Course not found or unauthorized")
        
        # Process each file
        file_mappings = {}
        
        for upload_file in files:
            filename_parts = upload_file.filename.split("_")
            if len(filename_parts) >= 3:
                file_type = filename_parts[0]  # 'video' or 'presentation'
                module_id = filename_parts[1]
                section_id = filename_parts[2].split(".")[0]
                
                if file_type == "video":
                    destination = VIDEO_DIR / course_id
                    destination.mkdir(exist_ok=True)
                    file_path = await save_upload_file(upload_file, destination)
                elif file_type == "presentation":
                    destination = PRESENTATION_DIR / course_id
                    destination.mkdir(exist_ok=True)
                    file_path = await save_upload_file(upload_file, destination)
                else:
                    continue
                
                key = f"{file_type}_{module_id}_{section_id}"
                file_mappings[key] = file_path
        
        # Update course document with file paths
        await collection_courses.update_one(
            {"course_id": course_id},
            {
                "$set": {
                    "file_mappings": file_mappings,
                    "updated_at": datetime.utcnow()
                }
            }
        )
        
        return {
            "success": True,
            "message": "Files uploaded successfully",
            "file_count": len(file_mappings)
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error uploading files: {str(e)}")

@app.get("/api/courses/user")
async def get_user_courses(
    credentials: HTTPAuthorizationCredentials = Depends(clerk_auth_guard)
):
    """Get all courses created by the authenticated user."""
    try:
        # Extract user_id
        import jwt
        token = credentials.credentials
        decoded = jwt.decode(token, options={"verify_signature": False})
        user_id = decoded.get("sub")
        
        # Fetch courses
        courses = await collection_courses.find({"user_id": user_id}).to_list(length=100)
        
        # Convert ObjectId to string
        for course in courses:
            course["_id"] = str(course["_id"])
        
        return {
            "success": True,
            "courses": courses,
            "count": len(courses)
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching courses: {str(e)}")

@app.get("/api/courses/")
async def get_user_courses(
    credentials: HTTPAuthorizationCredentials = Depends(clerk_auth_guard)
):
    """Get all courses created by the authenticated user."""
    try:
        # Extract user_id
        import jwt
        token = credentials.credentials
        decoded = jwt.decode(token, options={"verify_signature": False})
        # user_id = decoded.get("sub")
        
        # Fetch courses
        courses = await collection_courses.find().to_list(length=100)
        
        # Convert ObjectId to string
        for course in courses:
            course["_id"] = str(course["_id"])
        
        return {
            "success": True,
            "courses": courses,
            "count": len(courses)
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching courses: {str(e)}")


@app.get("/api/courses/{course_id}")
async def get_course_details(
    course_id: str,
    credentials: HTTPAuthorizationCredentials = Depends(clerk_auth_guard)
):
    """Get detailed information about a specific course."""
    try:
        # Extract user_id
        import jwt
        token = credentials.credentials
        decoded = jwt.decode(token, options={"verify_signature": False})
        user_id = decoded.get("sub")
        
        # Fetch course
        course = await collection_courses.find_one({"course_id": course_id})
        
        if not course:
            raise HTTPException(status_code=404, detail="Course not found")
        
        # Check authorization (optional - remove if courses should be public)
        # if course.get("user_id") != user_id:
        #     raise HTTPException(status_code=403, detail="Unauthorized access")
        
        # Convert ObjectId to string
        course["_id"] = str(course["_id"])
        
        return {
            "success": True,
            "course": course
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching course: {str(e)}")

@app.get("/api/courses/files/{course_id}/{file_type}/{module_id}/{section_id}")
async def get_course_file(
    course_id: str,
    file_type: str,
    module_id: str,
    section_id: str,
    credentials: HTTPAuthorizationCredentials = Depends(clerk_auth_guard)
):
    """
    Retrieve a specific file (video or presentation) for a course section.
    Returns the file path to be streamed or downloaded.
    """
    try:
        # Fetch course
        course = await collection_courses.find_one({"course_id": course_id})
        
        if not course:
            raise HTTPException(status_code=404, detail="Course not found")
        
        # Get file path from file_mappings
        file_key = f"{file_type}_{module_id}_{section_id}"
        file_mappings = course.get("file_mappings", {})
        file_path = file_mappings.get(file_key)
        
        if not file_path or not os.path.exists(file_path):
            raise HTTPException(status_code=404, detail="File not found")
        
        from fastapi.responses import FileResponse
        return FileResponse(
            path=file_path,
            media_type="application/octet-stream",
            filename=os.path.basename(file_path)
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving file: {str(e)}")








#########QUIZ#########################################

class QUIZDATA(BaseModel):
    quizTopic: str = ""
    totalMarks: int = 0
    totalQuestion: int = 0
    totalCorrect: int = 0

@app.post("/api/postQuizData")
async def protected_route(
    quizData: QUIZDATA,
    credentials: HTTPAuthorizationCredentials = Depends(clerk_auth_guard) 
):
    """Protected route requiring authentication"""
    user_id = credentials.decoded.get("sub")  # Clerk user ID

    try:
        qd = quizData.dict()
        print(qd)
        data = {
            "c_id": user_id,
            "quizTopic": qd["quizTopic"],
            "totalMarks": qd["totalMarks"],
            "totalQuestion": qd["totalQuestion"],
            "totalCorrect": qd["totalCorrect"],
            "submited_at": datetime.now(),
        }

        result = await collection_quiz.insert_one(data)
        
        print("done")
        return {
            "message": "success"
        }
    except:
        return{
            "message": "failed"
        }


#QUIZ HISTORY

@app.get("/api/getQuizHistory")
async def protected_route(
    credentials: HTTPAuthorizationCredentials = Depends(clerk_auth_guard) 
):
    """Protected route requiring authentication"""
    user_id = credentials.decoded.get("sub")  # Clerk user ID

    try:
        quiz_data = await collection_quiz.find({"c_id": user_id}).to_list()

        for r in quiz_data:
            r["_id"] = str(r["_id"])
            r["totalMarks"] = str(r["totalMarks"])+"/100"

        return {
            "message": "success",
            "report": quiz_data,
        }
    except:
        return{
            "message": "failed"
        }


@app.get("/api/report")
async def protected_route(
    credentials: HTTPAuthorizationCredentials = Depends(clerk_auth_guard) 
):
    """Protected route requiring authentication"""
    user_id = credentials.decoded.get("sub")  # Clerk user ID

    try:
        quiz_data = await collection_quiz.find({"c_id": user_id}).to_list()
        test_data = await collection_tests_score.find({"c_id": user_id}).to_list()
        # print(test_data)
        avg_q = 0
        # print(1)
        if quiz_data:
            _sum=0
            for i in quiz_data:
                _sum+=int(i["totalMarks"])
            avg_q = int((_sum)/len(quiz_data))

        total_tests = 0
        avg_tests = 0
        if test_data:
            total_tests = len(test_data)
            _sum = 0
            for i in test_data:
                _sum+=int(i["score_percentage"])
            avg_tests = int((_sum)/total_tests)
            pass
        
        print(2)
            
        report = {
            "quiz_taken": len(quiz_data) if quiz_data else 0,
            "quiz_avg": avg_q,
            "total_tests": total_tests,
            "avg_tests": avg_tests,
            "study_hour": 10,
            "overall_progress": 70,
            "course_complete": 10,
            "total_course": 15,
            "test_taken": 10,
            "test_avg": 80,
            "assignment_due": 3,
        }

        # print(3)
        # # # result = await collection_quiz.insert_one(report)
        # print(4)
        # print(report)
        
        print("done")
        return {
            "message": "success",
            "report": report,
        }
    except:
        return{
            "message": "failed"
        }




########COMMUNITY###########


@app.post("/api/createCommunityPosts")
async def create_post(
    file: UploadFile = File(...),
    caption: Optional[str] = Form(None),
    credentials: HTTPAuthorizationCredentials = Depends(clerk_auth_guard) 
):
    """Create a new post with image and caption"""
    user_id = credentials.decoded.get("sub")  # Clerk user ID
    
    try:
        # Validate file type
        if not file.content_type.startswith('image/'):
            raise HTTPException(status_code=400, detail="File must be an image")
        
        # Generate unique filename
        file_extension = os.path.splitext(file.filename)[1]
        unique_filename = f"{uuid.uuid4()}{file_extension}"
        file_path = os.path.join(UPLOAD_DIR, unique_filename)
        
        # Save file
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        # Create post object
        post = {
            "c_id": user_id,
            "id": str(uuid.uuid4()),
            "image_url": f"/uploads/posts/{unique_filename}",
            "caption": caption or "",
            "author": "User",  # Replace with actual user from Clerk
            "created_at": datetime.now().isoformat(),
            "likes": 0,
            "comments": []
        }
        
        # Add to database
        result = await collection_posts.insert_one(post)
        # posts_db.insert(0, post)
        
        return {
            "status_code":201
        }
    except:
        return {
            "status_code":500,
        }
    
    

@app.get("/api/getCommunityPosts")
async def protected_route(
    credentials: HTTPAuthorizationCredentials = Depends(clerk_auth_guard) 
):
    """Protected route requiring authentication"""
    user_id = credentials.decoded.get("sub")  # Clerk user ID

    try:
        a=[
            {
                "id":"0",
                "author":"0",
                "created_at":"0",
                "image_url": "0",
                "caption": "0",

            }
        ]

        result = await collection_posts.find().to_list(length=10)
        print(result[0])
        if result:
            # Convert ObjectId to string
            for r in result:
                r["_id"] = str(r["_id"])
                r["image_url"] = str(r["image_url"]).replace("/posts","")
            return {"posts": result[::-1]}
        
        return {"posts": a}
    except:
        return {"posts": []}





###############TESTS#
# Pydantic models
class Test(BaseModel):
    test_id: str
    title: str
    course: str
    description: str
    duration: int
    questions_count: int
    total_marks: int
    status: str = "available"
    created_at: Optional[datetime] = None
    questions: Optional[List[dict]] = None

class TestsResponse(BaseModel):
    tests: List[Test]
    count: int

@app.get("/api/tests", response_model=TestsResponse)
async def protected_route(
    credentials: HTTPAuthorizationCredentials = Depends(clerk_auth_guard) 
):
    """
    Fetch all available tests from MongoDB
    """
    user_id = credentials.decoded.get("sub")  # Clerk user ID
    try:
        tests_cursor = collection_tests.find({})
        tests_list = []
        
        async for test in tests_cursor:
            # Convert MongoDB _id to string and remove questions for list view
            test["_id"] = str(test["_id"])
            test.pop("questions", None)  # Remove questions from list view
            tests_list.append(test)
        
        return {
            "tests": tests_list[::-1],
            "count": len(tests_list)
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching tests: {str(e)}"
        )


@app.get("/api/test/{test_id}")
async def protected_route(
    test_id: str,
    credentials: HTTPAuthorizationCredentials = Depends(clerk_auth_guard) 
):
    """
    Fetch a specific test by test_id with all questions
    """
    user_id = credentials.decoded.get("sub")  # Clerk user ID
    try:
        test = await collection_tests.find_one({"test_id": test_id})
        
        if not test:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Test not found"
            )
        
        test["_id"] = str(test["_id"])
        return test
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching test: {str(e)}"
        )

@app.get("/api/get-test-score/{test_id}")
async def protected_route(
    test_id: str,
    credentials: HTTPAuthorizationCredentials = Depends(clerk_auth_guard) 
):
    """
    Fetch a specific test by test_id with all questions
    """
    user_id = credentials.decoded.get("sub")  # Clerk user ID
    try:
        test = await collection_tests_score.find_one(
            {
                "c_id": user_id,
                "test_id": test_id,
            }
        )
        
        if not test:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Test not found"
            )
        
        test["_id"] = str(test["_id"])
        return test

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching test: {str(e)}"
        )

@app.get("/api/get-completed-test-list")
async def protected_route(
    credentials: HTTPAuthorizationCredentials = Depends(clerk_auth_guard) 
):
    """
    Fetch a specific test by test_id with all questions
    """
    user_id = credentials.decoded.get("sub")  # Clerk user ID
    try:
        test = await collection_tests_score.find(
            {
                "c_id": user_id
            }
        ).to_list()

        
        if not test:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Test not found"
            )
        
        completed_tests = []

        for i in test:
            completed_tests.append(i["test_id"])
        
        return {
            "completed_tests": completed_tests
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching test: {str(e)}"
        )

@app.post("/api/test/{test_id}/submit")
async def submit_test(
    test_id: str,
    answers: dict,
    credentials: HTTPAuthorizationCredentials = Depends(clerk_auth_guard) 
):
    """
    Fetch a specific test by test_id with all questions
    """
    user_id = credentials.decoded.get("sub")  # Clerk user ID
    try:
        # Fetch test from database
        test = await collection_tests.find_one({"test_id": test_id})
        
        if not test:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Test not found"
            )
        
        # Calculate score
        correct_answers = 0
        total_questions = len(test.get("questions", []))
        
        for idx, question in enumerate(test.get("questions", [])):
            user_answer = answers.get(f"question_{idx}")
            if user_answer == question.get("correct_answer"):
                correct_answers += 1
        
        score_percentage = (correct_answers / total_questions) * 100 if total_questions > 0 else 0
        print(correct_answers)

        _r = await collection_tests_score.insert_one({
            "c_id": user_id,
            "test_id": test_id,
            "correct_answers": correct_answers,
            "total_questions": total_questions,
            "score_percentage": round(score_percentage, 2),
            "submitted_at": datetime.utcnow().isoformat()
        })

        return {
            "test_id": test_id,
            "correct_answers": correct_answers,
            "total_questions": total_questions,
            "score_percentage": round(score_percentage, 2),
            "submitted_at": datetime.utcnow().isoformat()
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error submitting test: {str(e)}"
        )



######CREATE TEST

class QuestionModel(BaseModel):
    question: str
    options: List[str]
    correct_answer: str

class CreateTestModel(BaseModel):
    test_id: str
    title: str
    course: str
    description: str
    duration: int
    questions_count: int
    total_marks: int
    status: str = "available"
    questions: List[QuestionModel]
    created_at: str

class TestCreatedResponse(BaseModel):
    message: str
    test_id: str
    inserted_id: str


@app.post("/api/create-test", response_model=TestCreatedResponse)
async def create_test(
    test_data: CreateTestModel,
    credentials: HTTPAuthorizationCredentials = Depends(clerk_auth_guard) 
):
    """
    Create a new test and save it to MongoDB
    """
    user_id = credentials.decoded.get("sub")  # Clerk user ID
    try:
        # Check if test_id already exists
        existing_test = await collection_tests.find_one({"test_id": test_data.test_id})
        if existing_test:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Test with ID '{test_data.test_id}' already exists"
            )
        
        # Convert Pydantic model to dict
        test_dict = test_data.model_dump()
        
        # Add metadata
        test_dict["created_by"] = user_id  # Clerk user ID
        test_dict["created_at"] = datetime.utcnow().isoformat()
        
        # Insert into MongoDB
        result = await collection_tests.insert_one(test_dict)
        
        return {
            "message": "Test created successfully",
            "test_id": test_data.test_id,
            "inserted_id": str(result.inserted_id)
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error creating test: {str(e)}"
        )



# Usage in routes
@app.get("/api/admin/users", dependencies=[Depends(require_role("admin"))])
async def admin_only_route():
    return {"message": "Admin access granted"}

@app.get("/api/client/dashboard", dependencies=[Depends(require_role("client"))])
async def client_dashboard():
    return {"message": "Client dashboard"}