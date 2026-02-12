import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

const API = 'http://localhost:8000'

function StudentPage() {
    const [students, setStudents] = useState([])
    const [courses, setCourses] = useState([])
    const [selectedStudent, setSelectedStudent] = useState('')
    const [loading, setLoading] = useState(true)
    const [feedback, setFeedback] = useState(null)

    // ── 데이터 로드 ──
    useEffect(() => {
        const fetchData = async () => {
            try {
                const [studentsRes, coursesRes] = await Promise.all([
                    fetch(`${API}/students`),
                    fetch(`${API}/courses`),
                ])
                const studentsData = await studentsRes.json()
                const coursesData = await coursesRes.json()
                setStudents(studentsData)
                setCourses(coursesData)
            } catch (err) {
                console.error('데이터 로드 실패:', err)
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [])

    // ── 수강 신청 ──
    const handleEnroll = async (courseId) => {
        setFeedback(null)

        if (!selectedStudent) {
            alert('학생을 먼저 선택해주세요')
            return
        }

        try {
            const res = await fetch(`${API}/enroll`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    student_id: Number(selectedStudent),
                    course_id: courseId,
                }),
            })

            if (!res.ok) {
                const err = await res.json()
                throw new Error(err.detail || '수강 신청에 실패했습니다.')
            }

            const data = await res.json()
            setFeedback({ type: 'success', text: `✅ ${data.message} (등록 ID: ${data.enrollment_id})` })
        } catch (err) {
            setFeedback({ type: 'error', text: `❌ ${err.message}` })
        }
    }

    const semesterLabel = (s) => `${s}학기`

    if (loading) {
        return (
            <div className="page-container">
                <div className="spinner"></div>
            </div>
        )
    }

    return (
        <div className="page-container">
            <Link to="/" className="back-link">← 홈으로 돌아가기</Link>
            <h1 className="page-title">🎓 학생 모드</h1>
            <p className="page-subtitle">학생을 선택하고 원하는 강의에 수강 신청하세요</p>

            {/* ── 학생 선택 바 ── */}
            <div className="student-select-bar">
                <label>👤 학생 선택</label>
                <select
                    className="form-select"
                    value={selectedStudent}
                    onChange={(e) => setSelectedStudent(e.target.value)}
                    style={{ flex: 1 }}
                >
                    <option value="">-- 학생을 선택하세요 --</option>
                    {students.map((s) => (
                        <option key={s.id} value={s.id}>
                            {s.name} ({s.email})
                        </option>
                    ))}
                </select>
            </div>

            {/* ── 피드백 ── */}
            {feedback && (
                <div className={`toast ${feedback.type === 'success' ? 'toast-success' : 'toast-error'}`}>
                    {feedback.text}
                </div>
            )}

            {/* ── 강의 목록 ── */}
            {courses.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
                    등록된 강의가 없습니다. 관리자에게 문의하세요.
                </div>
            ) : (
                <div className="course-grid">
                    {courses.map((course) => (
                        <div className="card course-card" key={course.id}>
                            <h3 className="card-title">{course.title}</h3>
                            <div className="course-info">
                                <span className="course-badge">👨‍🏫 {course.instructor}</span>
                                <span className="course-badge blue">👥 정원 {course.max_students}명</span>
                                <span className="course-badge pink">📅 {semesterLabel(course.semester)}</span>
                            </div>
                            <button
                                className="btn-enroll"
                                onClick={() => handleEnroll(course.id)}
                            >
                                수강 신청
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}

export default StudentPage
