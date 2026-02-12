# 📋 PRD: 수강 신청 시스템 (The Registration System)

> **Version**: 1.0  
> **Date**: 2026-02-12  
> **Status**: Draft

---

## 1. 프로젝트 개요

### 1.1 목표
관리자가 강의와 학생을 등록하고(Create), 학생이 강의에 수강 신청(Enroll)하는 **전체 사이클**을 완성하는 수강 신청 시스템을 구축합니다.

### 1.2 핵심 가치
- **관리자** → 강의 개설 및 학생 등록
- **학생** → 신분 확인(로그인 시뮬레이션) 후 강의 목록 조회 및 수강 신청
- **시스템** → 중복 신청 방지, 정원 관리 등 무결성 보장

### 1.3 기술 스택

| 계층 | 기술 |
|------|------|
| Database | MySQL (MySQL Workbench) |
| Backend | Python FastAPI | ORM(Object Relational Mapping) 사용할 것.
| Frontend | React (JavaScript) |

---

## 2. Database 설계

### 2.1 ERD (Entity Relationship Diagram)

```mermaid
erDiagram
    STUDENTS ||--o{ ENROLLMENTS : "신청"
    COURSES ||--o{ ENROLLMENTS : "수강대상"

    COURSES {
        int id PK "AUTO INCREMENT"
        varchar title "강의명"
        varchar instructor "강사명"
        int max_students "수강 정원"
        int semester "학기 (1~4)"
    }

    STUDENTS {
        int id PK "AUTO INCREMENT"
        varchar name "학생 이름"
        varchar email "이메일"
    }

    ENROLLMENTS {
        int id PK "AUTO INCREMENT"
        int student_id FK "students.id 참조"
        int course_id FK "courses.id 참조"
    }
```

### 2.2 테이블 상세

#### `courses` 테이블
| 컬럼 | 타입 | 제약 조건 | 설명 |
|------|------|-----------|------|
| `id` | INT | PK, AUTO_INCREMENT | 강의 고유 ID |
| `title` | VARCHAR(255) | NOT NULL | 강의명 |
| `instructor` | VARCHAR(255) | NOT NULL | 강사명 |
| `max_students` | INT | NOT NULL | 최대 수강 인원 |
| `semester` | INT | NOT NULL | 학기 (1, 2, 3, 4) |

#### `students` 테이블
| 컬럼 | 타입 | 제약 조건 | 설명 |
|------|------|-----------|------|
| `id` | INT | PK, AUTO_INCREMENT | 학생 고유 ID |
| `name` | VARCHAR(255) | NOT NULL | 학생 이름 |
| `email` | VARCHAR(255) | NOT NULL | 이메일 주소 |

#### `enrollments` 테이블
| 컬럼 | 타입 | 제약 조건 | 설명 |
|------|------|-----------|------|
| `id` | INT | PK, AUTO_INCREMENT | 등록 고유 ID |
| `student_id` | INT | FK → `students.id` | 학생 참조 |
| `course_id` | INT | FK → `courses.id` | 강의 참조 |

> [!IMPORTANT]
> - 모든 PK는 **AUTO_INCREMENT** 설정 필수
> - `enrollments.student_id` → `students.id`, `enrollments.course_id` → `courses.id` FK 연결 필수
> - 동일 `(student_id, course_id)` 조합의 중복 삽입 방지 로직 필요 (UNIQUE 제약 또는 애플리케이션 레벨 처리)

---

## 3. Backend API 명세 (FastAPI)

### 3.1 API 엔드포인트 요약

| 구분 | Method | Endpoint | 설명 |
|------|--------|----------|------|
| 관리자 | `POST` | `/courses` | 강의 개설 |
| 관리자 | `POST` | `/students` | 학생 등록 |
| 학생 | `GET` | `/courses` | 강의 목록 조회 |
| 학생 | `GET` | `/students` | 학생 목록 조회 (Select Box용) |
| 학생 | `POST` | `/enroll` | 수강 신청 |

---

### 3.2 API 상세

#### 📌 `POST /courses` — 강의 개설

**Request Body:**
```json
{
  "title": "웹 프로그래밍",
  "instructor": "김교수",
  "max_students": 30,
  "semester": 1
}
```

**Response (201):**
```json
{
  "id": 1,
  "title": "웹 프로그래밍",
  "instructor": "김교수",
  "max_students": 30,
  "semester": 1
}
```

---

#### 📌 `POST /students` — 학생 등록

**Request Body:**
```json
{
  "name": "홍길동",
  "email": "hong@example.com"
}
```

**Response (201):**
```json
{
  "id": 1,
  "name": "홍길동",
  "email": "hong@example.com"
}
```

---

#### 📌 `GET /courses` — 강의 목록 조회

**Response (200):**
```json
[
  {
    "id": 1,
    "title": "웹 프로그래밍",
    "instructor": "김교수",
    "max_students": 30,
    "semester": 1
  }
]
```

---

#### 📌 `GET /students` — 학생 목록 조회

**Response (200):**
```json
[
  {
    "id": 1,
    "name": "홍길동",
    "email": "hong@example.com"
  }
]
```

---

#### 📌 `POST /enroll` — 수강 신청

**Request Body:**
```json
{
  "student_id": 1,
  "course_id": 1
}
```

**Response 성공 (201):**
```json
{
  "message": "수강 신청이 완료되었습니다.",
  "enrollment_id": 1
}
```

**Response 실패 — 중복 신청 (400):**
```json
{
  "detail": "이미 해당 강의에 수강 신청되어 있습니다."
}
```

> [!WARNING]
> **중복 신청 방지 로직 필수**  
> `POST /enroll` 처리 시 DB에서 동일한 `(student_id, course_id)` 조합이 이미 존재하는지 **반드시 먼저 확인**(`query(...).first()`)한 후, 존재하면 **400 에러**를 반환해야 합니다.

---

## 4. Frontend 화면 명세 (React)

### 4.1 화면 구성 및 라우팅

```mermaid
flowchart TD
    A["/ (Home)"] -->|관리자 모드 클릭| B["/admin (Admin Page)"]
    A -->|학생 모드 클릭| C["/student (Student Page)"]
```

| 경로 | 화면명 | 설명 |
|------|--------|------|
| `/` | Home (진입 화면) | 역할 선택 |
| `/admin` | Admin Page (관리자 화면) | 강의 개설 + 학생 등록 |
| `/student` | Student Page (학생 화면) | 신분 선택 + 강의 조회 + 수강 신청 |

---

### 4.2 A. 진입 화면 (Home `/`)

**기능:** 사용자 역할을 선택합니다.

**UI 요소:**
- **[관리자 모드]** 버튼 → `/admin`으로 이동
- **[학생 모드]** 버튼 → `/student`으로 이동

**요구사항:**
- 두 개의 큰 버튼을 화면 중앙에 배치
- 직관적이고 깔끔한 디자인

---

### 4.3 B. 관리자 모드 (Admin Page `/admin`)

**기능 1 — 강의 개설:**
| 입력 필드 | 설명 |
|-----------|------|
| `title` | 강의명 입력 |
| `instructor` | 강사명 입력 |
| `max_students` | 수강 정원 입력 |
| `semester` | 학기 입력 (1, 2, 3, 4) |
| **[강의 개설]** 버튼 | `POST /courses` 호출 |

**기능 2 — 학생 등록:**
| 입력 필드 | 설명 |
|-----------|------|
| `name` | 학생 이름 입력 |
| `email` | 학생 이메일 입력 |
| **[학생 등록]** 버튼 | `POST /students` 호출 |

**UI 가이드:**
- 입력 폼(Input)과 제출 버튼(Button)을 그룹으로 묶어 배치
- 성공/실패 피드백 메시지 표시

---

### 4.4 C. 학생 모드 (Student Page `/student`)

> [!IMPORTANT]
> **가장 핵심적인 페이지입니다.** "누가(Who)" 신청하는지 특정하는 것이 관건입니다.

#### 기능 1 — 신분 선택 (Login Simulation)
- 화면 상단에 **Select Box** 배치
- `GET /students`로 학생 목록을 불러와 드롭다운에 표시
- 선택된 학생의 `id`를 `useState`에 저장

#### 기능 2 — 강의 목록 보기
- `useEffect`로 페이지 로드 시 `GET /courses` 호출
- 강의 정보를 **카드(Card) 형태**로 표시
- 카드에 표시할 정보: 강의명, 강사명, 수강 정원, 학기

#### 기능 3 — 수강 신청 하기
- 각 강의 카드에 **[신청]** 버튼 배치
- 클릭 시 `POST /enroll` 호출 (`{ student_id, course_id }`)
- 성공 → `alert("신청 완료!")`
- 실패 (중복 등) → 에러 메시지 표시

---

### 4.5 프런트엔드 방어 로직

| 상황 | 처리 |
|------|------|
| 학생 목록 로딩 중 | Select Box에 "로딩 중..." 표시 또는 신청 버튼 비활성화 |
| 학생 미선택 상태에서 [신청] 클릭 | `alert("학생을 먼저 선택해주세요")` 경고창 |
| 중복 신청 | 서버 에러 응답을 받아 에러 메시지 표시 |

---

### 4.6 UI 디자인 가이드라인 (한국 20대 타겟)

> [!TIP]
> 한국 20대가 선호하는 **밝고 산뜻한 감성 디자인**을 지향합니다. 소프트 화이트 배경에 라벤더-스카이블루 파스텔 그라데이션 포인트, 깔끔한 카드 UI, 부드러운 마이크로 애니메이션을 적용합니다.

#### 🎨 컬러 팔레트

| 용도 | 색상 | HEX | 설명 |
|------|------|-----|------|
| **배경 (Primary BG)** | 소프트 화이트 | `#F8F9FE` | 눈이 편한 따뜻한 화이트 |
| **카드 배경** | 퓨어 화이트 | `#FFFFFF` | 깔끔한 순백 카드 |
| **Primary** | 소프트 라벤더 | `#8B5CF6` | 메인 액션, CTA 버튼 |
| **Secondary** | 스카이 블루 | `#60A5FA` | 보조 버튼, 링크 |
| **Accent** | 로즈 핑크 | `#F9A8D4` | 강조, 뱃지, 알림 |
| **Success** | 라이트 민트 | `#6EE7B7` | 성공 메시지 |
| **Error** | 코랄 레드 | `#FCA5A5` | 에러 메시지 |
| **텍스트 (Primary)** | 차콜 그레이 | `#1E293B` | 본문 텍스트 |
| **텍스트 (Secondary)** | 미디엄 그레이 | `#64748B` | 부가 설명 텍스트 |
| **테두리/구분선** | 라이트 그레이 | `#E2E8F0` | 카드 테두리, 구분선 |

**그라데이션:**
- **CTA 버튼**: `linear-gradient(135deg, #8B5CF6, #60A5FA)` (라벤더 → 스카이블루)
- **헤더/강조 영역**: `linear-gradient(135deg, #C4B5FD, #BFDBFE)` (파스텔 라벤더 → 파스텔 블루)
- **배경 장식**: `radial-gradient(circle, rgba(139,92,246,0.06), transparent)` 은은한 보라빛 그로우

#### 🔤 타이포그래피

| 용도 | 폰트 | 사이즈 | 굵기 |
|------|------|--------|------|
| **시스템 폰트** | Pretendard (Google Fonts) | — | — |
| 페이지 타이틀 | Pretendard | 32px | 700 (Bold) |
| 섹션 헤딩 | Pretendard | 24px | 600 (SemiBold) |
| 카드 타이틀 | Pretendard | 18px | 600 |
| 본문 텍스트 | Pretendard | 15px | 400 (Regular) |
| 캡션/라벨 | Pretendard | 13px | 500 (Medium) |

#### 🧩 컴포넌트 스타일

**버튼 (Button):**
- Primary: 그라데이션 배경 (`#8B5CF6 → #60A5FA`), 흰색 텍스트, `border-radius: 12px`
- Hover 시: 밝기 증가 + 미세한 scale-up (`transform: scale(1.03)`)
- `box-shadow: 0 4px 16px rgba(139, 92, 246, 0.25)` 은은한 그림자

**입력 폼 (Input):**
- 배경: `#FFFFFF`, 테두리 `1px solid #E2E8F0`
- Focus 시: `border-color: #8B5CF6` + 라벤더 글로우 (`box-shadow: 0 0 0 3px rgba(139,92,246,0.1)`)
- `border-radius: 10px`, 충분한 `padding: 14px 16px`

**카드 (Card):**
- 배경: `#FFFFFF`, `box-shadow: 0 1px 3px rgba(0,0,0,0.06), 0 4px 12px rgba(0,0,0,0.04)`
- `border: 1px solid #F1F5F9`
- `border-radius: 16px`
- Hover 시: 그림자 강화 + 미세한 lift (`translateY(-4px)`)

**Select Box:**
- 화이트 배경 + 라벤더 포커스 테두리
- 선택 항목에 라벤더 포인트 하이라이트

**알림/토스트 (Feedback):**
- 성공: 민트 배경 (`#ECFDF5`) + 그린 텍스트 + 아이콘
- 에러: 로즈 배경 (`#FFF1F2`) + 레드 텍스트 + 아이콘
- 하단 또는 상단에서 슬라이드-인 애니메이션

#### ✨ 마이크로 인터랙션 & 애니메이션

| 요소 | 효과 | 속성 |
|------|------|------|
| 페이지 전환 | 부드러운 fade-in | `opacity`, `300ms ease` |
| 카드 등장 | 아래에서 위로 슬라이드 | `translateY(20px→0)`, `400ms ease-out` |
| 버튼 hover | 그림자 강조 + 미세 확대 | `scale(1.03)`, `200ms` |
| 입력 필드 focus | 라벤더 테두리 전환 | `border-color + box-shadow`, `200ms` |
| 성공/에러 메시지 | 토스트 슬라이드-인 | `translateY`, `300ms` |
| 로딩 상태 | 라벤더 스피너 또는 펄스 효과 | `rotate animation`, `infinite` |

#### 📐 레이아웃 원칙

- **최대 너비**: 컨텐츠 영역 `max-width: 960px`, 화면 중앙 정렬
- **간격 체계**: 8px 배수 사용 (`8, 16, 24, 32, 48px`)
- **카드 그리드**: 강의 목록은 반응형 그리드 (`grid-template-columns: repeat(auto-fill, minmax(300px, 1fr))`)
- **모바일 대응**: 768px 이하에서 단일 컬럼 전환

---

## 5. 사용자 시나리오 (User Flow)

```mermaid
sequenceDiagram
    participant Admin as 관리자
    participant System as 시스템
    participant Student as 학생

    Admin->>System: 강의 개설 (POST /courses)
    System-->>Admin: 강의 생성 완료

    Admin->>System: 학생 등록 (POST /students)
    System-->>Admin: 학생 등록 완료

    Student->>System: 학생 목록 조회 (GET /students)
    System-->>Student: 학생 목록 반환

    Student->>System: 신분 선택 (Select Box)

    Student->>System: 강의 목록 조회 (GET /courses)
    System-->>Student: 강의 목록 반환

    Student->>System: 수강 신청 (POST /enroll)
    System-->>Student: 신청 완료!

    Student->>System: 동일 강의 재신청 (POST /enroll)
    System-->>Student: ❌ 400 에러 (중복 신청)
```

---

## 6. 체크리스트

### DB 설계
- [ ] `courses`, `students`, `enrollments` 테이블 생성
- [ ] 모든 PK에 AUTO_INCREMENT 설정
- [ ] `enrollments` 테이블에 FK 제약 조건 설정

### Backend
- [ ] `POST /courses` 구현
- [ ] `POST /students` 구현
- [ ] `GET /courses` 구현
- [ ] `GET /students` 구현
- [ ] `POST /enroll` 구현
- [ ] 중복 신청 방지 로직 구현 (400 에러 반환)
- [ ] CORS 설정

### Frontend
- [ ] Home 화면 — 역할 선택 버튼
- [ ] Admin 화면 — 강의 개설 폼
- [ ] Admin 화면 — 학생 등록 폼
- [ ] Student 화면 — 학생 Select Box (로그인 시뮬레이션)
- [ ] Student 화면 — 강의 목록 카드 표시
- [ ] Student 화면 — 수강 신청 버튼 및 결과 처리
- [ ] 로딩 중 상태 처리
- [ ] 학생 미선택 경고 처리
