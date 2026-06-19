# 📋 PRD: 개인 개발 블로그 (Notion CMS)

> **Product Requirements Document**
> 버전: 1.0.0 | 작성일: 2026-06-19

---

## 1. 프로젝트 개요

### 1.1 프로젝트명
**개인 개발 블로그** — Notion을 CMS로 활용한 기술 블로그

### 1.2 목적
Notion에서 글을 작성하면 별도의 배포 없이 블로그에 자동 반영되는 개인 기술 블로그를 구축한다.
콘텐츠 관리는 Notion에서, 프론트엔드 렌더링은 Next.js가 담당하는 구조로 개발 경험과 콘텐츠 관리 편의성을 동시에 확보한다.

### 1.3 CMS로 Notion을 선택한 이유
| 이유 | 설명 |
|------|------|
| 익숙한 작성 환경 | Markdown 대비 Notion 에디터가 더 편리함 |
| 자동 반영 | 글 작성 후 별도 커밋/배포 불필요 |
| 무료 API | Notion API는 무료로 제공됨 |
| 풍부한 블록 타입 | 코드 블록, 콜아웃, 토글 등 다양한 콘텐츠 표현 가능 |

---

## 2. 기술 스택

| 분류 | 기술 | 버전 |
|------|------|------|
| Framework | Next.js | 15.x (App Router) |
| Language | TypeScript | 5.x |
| CMS | Notion API | `@notionhq/client` |
| Styling | Tailwind CSS | v4 |
| UI Components | shadcn/ui | latest |
| Icons | Lucide React | latest |
| Deployment | Vercel | — |

---

## 3. Notion 데이터베이스 구조

블로그 글은 하나의 Notion 데이터베이스로 관리한다.

| 속성명 | Notion 타입 | 설명 | 필수 |
|--------|-------------|------|------|
| `Title` | `title` | 글 제목 | ✅ |
| `Category` | `select` | 카테고리 (예: Next.js, TypeScript) | ✅ |
| `Tags` | `multi_select` | 태그 목록 | ✅ |
| `Published` | `date` | 발행일 | ✅ |
| `Status` | `select` | `초안` / `발행됨` | ✅ |
| `Slug` | `rich_text` | URL 슬러그 (없으면 페이지 ID 사용) | ⬜ |
| `Description` | `rich_text` | 글 요약 (목록 카드에 표시) | ⬜ |
| `Cover` | `files` | 대표 이미지 | ⬜ |

> **조회 조건**: `Status === "발행됨"` 인 항목만 공개 노출

---

## 4. 주요 기능 요구사항

### 4.1 기능 목록

| 기능 ID | 기능명 | 우선순위 | MVP 포함 |
|---------|--------|----------|----------|
| F-01 | 글 목록 조회 | 높음 | ✅ |
| F-02 | 글 상세 페이지 | 높음 | ✅ |
| F-03 | 카테고리 필터링 | 중간 | ✅ |
| F-04 | 검색 기능 | 중간 | ⬜ |
| F-05 | 반응형 디자인 | 높음 | ✅ |
| F-06 | ISR 캐싱 | 중간 | ✅ |
| F-07 | OG 메타 태그 | 낮음 | ⬜ |
| F-08 | 다크모드 | 낮음 | ⬜ |

### 4.2 기능 상세

#### F-01: 글 목록 조회
- Notion 데이터베이스에서 `Status === "발행됨"` 항목만 조회
- `Published` 기준 최신순 정렬
- 카드 형태로 표시: 제목, 카테고리, 태그, 발행일, 요약

#### F-02: 글 상세 페이지
- URL 패턴: `/blog/[slug]` 또는 `/blog/[id]`
- Notion 페이지 블록을 HTML로 변환하여 렌더링
- 지원 블록 타입: 단락, 제목(H1~H3), 코드 블록, 인용, 목록, 이미지, 콜아웃, 토글
- 이전/다음 글 네비게이션

#### F-03: 카테고리 필터링
- 글 목록 상단에 카테고리 탭/버튼 표시
- 선택한 카테고리에 해당하는 글만 필터링
- URL 쿼리 파라미터로 상태 유지: `?category=Next.js`

#### F-04: 검색 기능
- 제목 및 태그 기준 클라이언트 사이드 검색
- 검색창 UX: 디바운스 300ms 적용

#### F-05: 반응형 디자인
- 모바일(< 768px), 태블릿(768px~), 데스크탑(1024px~) 지원
- 글 목록: 모바일 1열, 태블릿 2열, 데스크탑 3열 그리드

#### F-06: ISR 캐싱
- 글 목록: `revalidate = 3600` (1시간)
- 글 상세: `revalidate = 3600` (1시간)
- On-demand revalidation 지원 (Webhook 연동 시 확장 가능)

---

## 5. 화면 구성

### 5.1 페이지 목록

| 경로 | 페이지명 | 설명 |
|------|----------|------|
| `/` | 홈 | 최근 글 목록 (최대 6개) + 전체 글 링크 |
| `/blog` | 글 전체 목록 | 전체 글 목록 + 카테고리 필터 + 검색 |
| `/blog/[slug]` | 글 상세 | 개별 글 본문 |
| `/blog/category/[category]` | 카테고리 페이지 | 특정 카테고리 글 목록 |

### 5.2 레이아웃 구조

```
┌─────────────────────────────────────┐
│             Header/Nav              │  ← 블로그명, 네비게이션
├─────────────────────────────────────┤
│                                     │
│          Page Content               │
│                                     │
├─────────────────────────────────────┤
│              Footer                 │  ← 저작권, 소셜 링크
└─────────────────────────────────────┘
```

### 5.3 홈 페이지 (`/`)

```
┌─────────────────────────────────────┐
│  안녕하세요, [이름]입니다            │  ← 히어로 섹션
│  개발 블로그에 오신 걸 환영합니다    │
├─────────────────────────────────────┤
│  최근 글                  [전체 보기]│
│  ┌──────┐ ┌──────┐ ┌──────┐        │
│  │ 카드 │ │ 카드 │ │ 카드 │        │  ← 최근 6개
│  └──────┘ └──────┘ └──────┘        │
└─────────────────────────────────────┘
```

### 5.4 글 목록 페이지 (`/blog`)

```
┌─────────────────────────────────────┐
│  [검색창]                           │
│  [전체] [Next.js] [TypeScript] ...  │  ← 카테고리 탭
├─────────────────────────────────────┤
│  ┌──────┐ ┌──────┐ ┌──────┐        │
│  │ 카드 │ │ 카드 │ │ 카드 │        │
│  └──────┘ └──────┘ └──────┘        │
│  ┌──────┐ ┌──────┐ ┌──────┐        │
│  │ 카드 │ │ 카드 │ │ 카드 │        │
│  └──────┘ └──────┘ └──────┘        │
└─────────────────────────────────────┘
```

### 5.5 글 상세 페이지 (`/blog/[slug]`)

```
┌─────────────────────────────────────┐
│  [카테고리 뱃지]                    │
│  글 제목                            │
│  발행일 · 태그 태그 태그            │
├─────────────────────────────────────┤
│                                     │
│         본문 콘텐츠 영역            │
│                                     │
├─────────────────────────────────────┤
│  ← 이전 글    다음 글 →            │
└─────────────────────────────────────┘
```

---

## 6. API 설계

### 6.1 Notion API 연동 함수

```typescript
// 글 목록 조회
getPublishedPosts(options?: { category?: string; limit?: number }): Promise<Post[]>

// 글 상세 조회
getPostBySlug(slug: string): Promise<Post | null>

// 카테고리 목록 조회
getCategories(): Promise<string[]>

// 글 검색 (클라이언트 사이드)
searchPosts(query: string, posts: Post[]): Post[]
```

### 6.2 데이터 타입 정의

```typescript
interface Post {
  id: string
  slug: string
  title: string
  category: string
  tags: string[]
  publishedAt: string
  status: 'draft' | 'published'
  description?: string
  coverImage?: string
}

interface PostContent extends Post {
  blocks: NotionBlock[]
}
```

---

## 7. 환경 변수

| 변수명 | 설명 | 필수 |
|--------|------|------|
| `NOTION_API_KEY` | Notion Integration 시크릿 키 | ✅ |
| `NOTION_DATABASE_ID` | 블로그 데이터베이스 ID | ✅ |

---

## 8. 구현 단계 (MVP)

### Phase 1: 환경 설정
- [ ] `@notionhq/client` 패키지 설치
- [ ] `.env.local` 환경 변수 설정
- [ ] Notion Integration 생성 및 데이터베이스 연결
- [ ] Notion 데이터베이스 스키마 생성

### Phase 2: Notion API 연동
- [ ] Notion 클라이언트 초기화 (`src/lib/notion.ts`)
- [ ] 글 목록 조회 함수 구현
- [ ] 글 상세 조회 함수 구현
- [ ] 카테고리 목록 조회 함수 구현

### Phase 3: 페이지 구현
- [ ] 공통 레이아웃 (Header, Footer)
- [ ] 홈 페이지 (`/`)
- [ ] 글 목록 페이지 (`/blog`)
- [ ] 글 상세 페이지 (`/blog/[slug]`)
- [ ] 카테고리 페이지 (`/blog/category/[category]`)

### Phase 4: 컴포넌트 구현
- [ ] `PostCard` — 글 목록 카드
- [ ] `CategoryFilter` — 카테고리 필터 탭
- [ ] `SearchInput` — 검색 입력
- [ ] `NotionRenderer` — Notion 블록 렌더러
- [ ] `CodeBlock` — 코드 블록 (Syntax Highlighting)

### Phase 5: 스타일링 및 최적화
- [ ] 반응형 레이아웃 적용
- [ ] ISR 캐싱 설정
- [ ] Next.js Image 최적화 (Notion 이미지 도메인 허용)
- [ ] 메타 태그 및 SEO 기본 설정
- [ ] Vercel 배포

---

## 9. 비기능 요구사항

| 항목 | 요구사항 |
|------|----------|
| 성능 | Lighthouse 성능 점수 80점 이상 |
| 접근성 | Lighthouse 접근성 점수 90점 이상 |
| SEO | 기본 메타 태그, OG 태그 적용 |
| 캐싱 | ISR 적용으로 Notion API 호출 최소화 |
| 보안 | API 키 서버 사이드에서만 사용 (클라이언트 노출 금지) |

---

## 10. 향후 확장 계획 (Post-MVP)

- [ ] 다크모드 지원
- [ ] 댓글 기능 (giscus)
- [ ] RSS 피드
- [ ] 사이트맵 자동 생성
- [ ] On-demand ISR (Notion Webhook 연동)
- [ ] 조회수 트래킹
- [ ] 관련 글 추천
