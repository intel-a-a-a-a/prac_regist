import { Link } from 'react-router-dom'

function HomePage() {
    return (
        <div className="home-container">
            <h1 className="home-title">📚 수강 신청 시스템</h1>
            <p className="home-subtitle">역할을 선택하여 시작하세요</p>

            <div className="home-buttons">
                <Link to="/admin" className="role-card">
                    <span className="role-icon">🛠️</span>
                    <span className="role-label">관리자 모드</span>
                    <span className="role-desc">강의 개설 · 학생 등록</span>
                </Link>

                <Link to="/student" className="role-card">
                    <span className="role-icon">🎓</span>
                    <span className="role-label">학생 모드</span>
                    <span className="role-desc">강의 조회 · 수강 신청</span>
                </Link>
            </div>
        </div>
    )
}

export default HomePage
