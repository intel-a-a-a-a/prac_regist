from fastapi import FastAPI, Depends, HTTPException, status, Body
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from database import engine, get_db, Base
from models import Course, Student, Enrollment
from schemas import (
    CourseCreate, CourseResponse,
    StudentCreate, StudentResponse,
    EnrollRequest, EnrollResponse,
)

# 테이블 자동 생성
Base.metadata.create_all(bind=engine)

app = FastAPI(title="수강 신청 시스템")

# CORS 설정
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── 강의 개설 ──
@app.post("/courses", response_model=CourseResponse, status_code=status.HTTP_201_CREATED)
def create_course(course: CourseCreate = Body(...), db: Session = Depends(get_db)):
    new_course = Course(**course.model_dump())
    db.add(new_course)
    db.commit()
    db.refresh(new_course)
    return new_course


# ── 강의 목록 조회 ──
@app.get("/courses", response_model=list[CourseResponse])
def get_courses(db: Session = Depends(get_db)):
    return db.query(Course).all()


# ── 학생 등록 ──
@app.post("/students", response_model=StudentResponse, status_code=status.HTTP_201_CREATED)
def create_student(student: StudentCreate = Body(...), db: Session = Depends(get_db)):
    new_student = Student(**student.model_dump())
    db.add(new_student)
    db.commit()
    db.refresh(new_student)
    return new_student


# ── 학생 목록 조회 ──
@app.get("/students", response_model=list[StudentResponse])
def get_students(db: Session = Depends(get_db)):
    return db.query(Student).all()


# ── 수강 신청 ──
@app.post("/enroll", response_model=EnrollResponse, status_code=status.HTTP_201_CREATED)
def enroll(req: EnrollRequest = Body(...), db: Session = Depends(get_db)):
    # 중복 신청 확인
    existing = (
        db.query(Enrollment)
        .filter(
            Enrollment.student_id == req.student_id,
            Enrollment.course_id == req.course_id,
        )
        .first()
    )
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="이미 해당 강의에 수강 신청되어 있습니다.",
        )

    new_enrollment = Enrollment(student_id=req.student_id, course_id=req.course_id)
    db.add(new_enrollment)
    db.commit()
    db.refresh(new_enrollment)

    return EnrollResponse(
        message="수강 신청이 완료되었습니다.",
        enrollment_id=new_enrollment.id,
    )


if __name__ == "__main__":
    import subprocess
    import sys

    # requirements.txt 자동 설치
    subprocess.check_call([sys.executable, "-m", "pip", "install", "-r", "requirements.txt", "-q"])

    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
