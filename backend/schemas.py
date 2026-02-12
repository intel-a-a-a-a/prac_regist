from pydantic import BaseModel


# ── Course ──
class CourseCreate(BaseModel):
    title: str
    instructor: str
    max_students: int
    semester: int


class CourseResponse(BaseModel):
    id: int
    title: str
    instructor: str
    max_students: int
    semester: int

    class Config:
        from_attributes = True


# ── Student ──
class StudentCreate(BaseModel):
    name: str
    email: str


class StudentResponse(BaseModel):
    id: int
    name: str
    email: str

    class Config:
        from_attributes = True


# ── Enrollment ──
class EnrollRequest(BaseModel):
    student_id: int
    course_id: int


class EnrollResponse(BaseModel):
    message: str
    enrollment_id: int
