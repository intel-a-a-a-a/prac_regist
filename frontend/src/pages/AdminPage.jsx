import { useState } from 'react'
import { Link } from 'react-router-dom'

const API = 'http://localhost:8000'

function AdminPage() {
    // ── 강의 개설 상태 ──
    const [courseForm, setCourseForm] = useState({
        title: '',
        instructor: '',
        max_students: '',
        semester: '1',
    })
    const [courseMsg, setCourseMsg] = useState(null)

    // ── 학생 등록 상태 ──
    const [studentForm, setStudentForm] = useState({
        name: '',
        email: '',
    })
    const [studentMsg, setStudentMsg] = useState(null)

    // ── 강의 개설 ──
    const handleCourseSubmit = async (e) => {
        e.preventDefault()
        setCourseMsg(null)
        try {
            const res = await fetch(`${API}/courses`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...courseForm,
                    max_students: Number(courseForm.max_students),
                    semester: Number(courseForm.semester),
                }),
            })
            if (!res.ok) throw new Error('강의 개설에 실패했습니다.')
            const data = await res.json()
            setCourseMsg({ type: 'success', text: `✅ "${data.title}" 강의가 개설되었습니다! (ID: ${data.id})` })
            setCourseForm({ title: '', instructor: '', max_students: '', semester: '1' })
        } catch (err) {
            setCourseMsg({ type: 'error', text: `❌ ${err.message}` })
        }
    }

    // ── 학생 등록 ──
    const handleStudentSubmit = async (e) => {
        e.preventDefault()
        setStudentMsg(null)
        try {
            const res = await fetch(`${API}/students`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(studentForm),
            })
            if (!res.ok) throw new Error('학생 등록에 실패했습니다.')
            const data = await res.json()
            setStudentMsg({ type: 'success', text: `✅ "${data.name}" 학생이 등록되었습니다! (ID: ${data.id})` })
            setStudentForm({ name: '', email: '' })
        } catch (err) {
            setStudentMsg({ type: 'error', text: `❌ ${err.message}` })
        }
    }

    return (
        <div className="page-container">
            <Link to="/" className="back-link">← 홈으로 돌아가기</Link>
            <h1 className="page-title">🛠️ 관리자 모드</h1>
            <p className="page-subtitle">강의를 개설하고 학생을 등록하세요</p>

            <div className="admin-grid">
                {/* ── 강의 개설 카드 ── */}
                <div className="card">
                    <h2 className="card-title">📖 강의 개설</h2>
                    <form onSubmit={handleCourseSubmit}>
                        <div className="form-group">
                            <label className="form-label">강의명</label>
                            <input
                                className="form-input"
                                type="text"
                                placeholder="예: 웹 프로그래밍"
                                value={courseForm.title}
                                onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">강사명</label>
                            <input
                                className="form-input"
                                type="text"
                                placeholder="예: 김교수"
                                value={courseForm.instructor}
                                onChange={(e) => setCourseForm({ ...courseForm, instructor: e.target.value })}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">수강 정원</label>
                            <input
                                className="form-input"
                                type="number"
                                placeholder="예: 30"
                                min="1"
                                value={courseForm.max_students}
                                onChange={(e) => setCourseForm({ ...courseForm, max_students: e.target.value })}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">학기</label>
                            <select
                                className="form-select"
                                value={courseForm.semester}
                                onChange={(e) => setCourseForm({ ...courseForm, semester: e.target.value })}
                            >
                                <option value="1">1학기</option>
                                <option value="2">2학기</option>
                                <option value="3">3학기</option>
                                <option value="4">4학기</option>
                            </select>
                        </div>
                        <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                            강의 개설
                        </button>
                    </form>
                    {courseMsg && (
                        <div className={`toast ${courseMsg.type === 'success' ? 'toast-success' : 'toast-error'}`}>
                            {courseMsg.text}
                        </div>
                    )}
                </div>

                {/* ── 학생 등록 카드 ── */}
                <div className="card">
                    <h2 className="card-title">🧑‍🎓 학생 등록</h2>
                    <form onSubmit={handleStudentSubmit}>
                        <div className="form-group">
                            <label className="form-label">학생 이름</label>
                            <input
                                className="form-input"
                                type="text"
                                placeholder="예: 홍길동"
                                value={studentForm.name}
                                onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">이메일</label>
                            <input
                                className="form-input"
                                type="email"
                                placeholder="예: hong@example.com"
                                value={studentForm.email}
                                onChange={(e) => setStudentForm({ ...studentForm, email: e.target.value })}
                                required
                            />
                        </div>
                        <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '16px' }}>
                            학생 등록
                        </button>
                    </form>
                    {studentMsg && (
                        <div className={`toast ${studentMsg.type === 'success' ? 'toast-success' : 'toast-error'}`}>
                            {studentMsg.text}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default AdminPage
