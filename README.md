# 개인 개발 블로그

Notion을 CMS로 활용한 개인 기술 블로그입니다. Notion에서 글을 작성하면 별도의 배포 없이 블로그에 자동으로 반영됩니다.

## 기술 스택

- **Framework**: Next.js 15 (App Router + Turbopack)
- **Language**: TypeScript
- **CMS**: Notion API (`@notionhq/client`)
- **Styling**: Tailwind CSS v4 + shadcn/ui
- **Deployment**: Vercel

## 시작하기

### 1. 패키지 설치

```bash
npm install
```

### 2. 환경 변수 설정

`.env.local` 파일을 생성하고 아래 값을 입력하세요.

```bash
NOTION_API_KEY=your_notion_integration_secret
NOTION_DATABASE_ID=your_notion_database_id
```

> **Notion 설정 방법**
>
> 1. [Notion Integrations](https://www.notion.so/my-integrations)에서 Integration 생성
> 2. 블로그 데이터베이스에 Integration 연결
> 3. 데이터베이스 URL에서 Database ID 복사

### 3. Notion 데이터베이스 구조

블로그 데이터베이스에 아래 속성을 추가하세요.

| 속성명      | 타입                       |
| ----------- | -------------------------- |
| `Title`     | title                      |
| `Category`  | select                     |
| `Tags`      | multi_select               |
| `Published` | date                       |
| `Status`    | select (`초안` / `발행됨`) |

### 4. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 열어 확인하세요.

## 주요 기능

- Notion 데이터베이스에서 블로그 글 목록 조회
- 글 상세 페이지 렌더링
- 카테고리별 필터링
- 검색 기능
- 반응형 디자인
- ISR(Incremental Static Regeneration) 캐싱

## 화면 구성

| 경로                        | 설명                         |
| --------------------------- | ---------------------------- |
| `/`                         | 홈 — 최근 글 목록            |
| `/blog`                     | 전체 글 목록 + 카테고리 필터 |
| `/blog/[slug]`              | 글 상세 페이지               |
| `/blog/category/[category]` | 카테고리별 글 목록           |

## 스크립트

```bash
npm run dev        # 개발 서버 실행 (Turbopack)
npm run build      # 프로덕션 빌드
npm run start      # 프로덕션 서버 실행
npm run check-all  # 린트 + 타입 검사 통합 실행
```

## 배포

[Vercel](https://vercel.com)에 배포하는 것을 권장합니다. 환경 변수(`NOTION_API_KEY`, `NOTION_DATABASE_ID`)를 Vercel 프로젝트 설정에 추가하세요.

## 문서

- [PRD (제품 요구사항)](./docs/PRD.md)
