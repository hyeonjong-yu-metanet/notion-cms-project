# Development Guidelines — Notion CMS Blog

## 1. 프로젝트 개요

- **목적**: Notion을 CMS로 사용하는 개인 기술 블로그. Notion에서 글 작성 시 별도 배포 없이 자동 반영.
- **기술 스택**: Next.js 15.5.3 (App Router), TypeScript 5 (strict), TailwindCSS v4, shadcn/ui (new-york), `@notionhq/client`
- **배포**: Vercel (ISR 전략 사용)
- **문서 참조**: `docs/PRD.md` (요구사항), `docs/ROADMAP.md` (개발 계획), `docs/guides/` (세부 가이드)

---

## 2. 디렉토리 구조 및 파일 위치 규칙

```
src/
├── app/
│   ├── layout.tsx              # 루트 레이아웃 (전역 설정)
│   ├── page.tsx                # 홈 (/) — 최근 글 6개
│   ├── globals.css
│   └── blog/
│       ├── page.tsx            # /blog — 전체 글 목록
│       ├── [slug]/
│       │   └── page.tsx        # /blog/[slug] — 글 상세
│       └── category/
│           └── [category]/
│               └── page.tsx    # /blog/category/[category]
├── components/
│   ├── ui/                     # shadcn/ui 컴포넌트만
│   ├── layout/                 # header.tsx, footer.tsx, container.tsx
│   ├── navigation/             # main-nav.tsx, mobile-nav.tsx
│   ├── blog/                   # PostCard, CategoryFilter, SearchInput, NotionRenderer, CodeBlock
│   ├── sections/               # 홈 페이지 섹션 컴포넌트
│   └── providers/              # React Context 프로바이더
└── lib/
    ├── notion.ts               # Notion 클라이언트 유일한 진입점
    ├── env.ts                  # 환경변수 검증 (zod)
    ├── utils.ts                # 공통 유틸리티 (cn 등)
    ├── types/
    │   └── notion.ts           # Post, PostContent 타입 정의
    └── schemas/                # Zod 스키마
```

### 파일 위치 결정 기준

- Notion API 호출 함수 → `src/lib/notion.ts`에만 작성
- 환경변수 참조 → 반드시 `src/lib/env.ts`를 통해서만 접근
- 블로그 컴포넌트 (`PostCard`, `CategoryFilter` 등) → `src/components/blog/`
- 타입 정의 → `src/lib/types/notion.ts`
- 페이지 추가 시 → `src/app/` 하위에 App Router 규칙 준수

---

## 3. Notion API 연동 규칙

### 필수 규칙

- **Notion API는 서버 컴포넌트 또는 서버 전용 함수에서만 호출** — `'use client'` 컴포넌트에서 직접 호출 금지
- `src/lib/notion.ts`가 유일한 Notion 클라이언트 진입점 — 다른 파일에서 `new Client()` 직접 생성 금지
- `NOTION_API_KEY`, `NOTION_DATABASE_ID`는 클라이언트 번들에 포함되어서는 안 됨 (`NEXT_PUBLIC_` 접두사 사용 금지)

### Notion 데이터베이스 필드 매핑

| 속성명        | Notion 타입    | 설명                    |
| ------------- | -------------- | ----------------------- |
| `Title`       | `title`        | 글 제목                 |
| `Category`    | `select`       | 카테고리                |
| `Tags`        | `multi_select` | 태그 목록               |
| `Published`   | `date`         | 발행일                  |
| `Status`      | `select`       | `초안` / `발행됨`       |
| `Slug`        | `rich_text`    | URL 슬러그              |
| `Description` | `rich_text`    | 글 요약                 |
| `Cover`       | `files`        | 대표 이미지             |

- **조회 조건**: `Status === "발행됨"` 인 항목만 반환
- `Slug` 없을 경우 Notion 페이지 ID를 slug로 사용

### Notion API 함수 시그니처 (변경 시 동기화 필수)

```typescript
// src/lib/notion.ts
getPublishedPosts(options?: { category?: string; limit?: number }): Promise<Post[]>
getPostBySlug(slug: string): Promise<Post | null>
getCategories(): Promise<string[]>
searchPosts(query: string, posts: Post[]): Post[]  // 클라이언트 사이드 순수 함수
```

---

## 4. 타입 시스템 규칙

- **`any` 타입 사용 금지** — 불명확한 타입은 `unknown` 후 타입 가드 사용
- 모든 Notion 관련 타입은 `src/lib/types/notion.ts`에 정의

### 핵심 타입 (변경 시 참조 파일 전체 동기화)

```typescript
// src/lib/types/notion.ts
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

## 5. ISR 캐싱 규칙

- 글 목록 페이지(`/blog`): `export const revalidate = 3600`
- 글 상세 페이지(`/blog/[slug]`): `export const revalidate = 3600`
- 홈 페이지(`/`): `export const revalidate = 3600`
- **`fetch` 캐싱이 아닌 페이지 레벨 `revalidate` 사용**

```typescript
// 각 page.tsx 파일 최상단에 선언
export const revalidate = 3600
```

---

## 6. 컴포넌트 규칙

### 컴포넌트 배치

| 위치                       | 용도                                        |
| -------------------------- | ------------------------------------------- |
| `src/components/ui/`       | shadcn/ui 컴포넌트만 (npx shadcn add로 추가)|
| `src/components/layout/`   | Header, Footer, Container                   |
| `src/components/navigation/` | MainNav, MobileNav                        |
| `src/components/blog/`     | PostCard, CategoryFilter, SearchInput, NotionRenderer, CodeBlock |
| `src/components/sections/` | 홈페이지 히어로, 피처 섹션                  |
| `src/components/providers/`| ThemeProvider 등 Context 프로바이더         |

### 컴포넌트 작성 규칙

- 컴포넌트 이름: PascalCase (`PostCard`, `CategoryFilter`)
- 파일명: kebab-case (`post-card.tsx`, `category-filter.tsx`)
- `ui/` 컴포넌트는 비즈니스 로직 포함 금지 — props로만 동작 제어
- 파일 300줄 초과 시 분리
- Named export 사용 (`export function PostCard()`), 페이지만 default export

### shadcn/ui 컴포넌트 추가

```bash
npx shadcn@latest add [component-name]
# 추가된 파일은 src/components/ui/에 자동 생성됨
```

---

## 7. 코드 스타일 규칙

### 네이밍

- 변수/함수: camelCase
- 컴포넌트: PascalCase
- 파일명: kebab-case
- 폴더명: kebab-case (소문자)
- 상수: UPPER_SNAKE_CASE

### Import 순서

```typescript
// 1. 외부 라이브러리
import { Client } from '@notionhq/client'

// 2. 내부 모듈 (@/ 경로 별칭 필수)
import { Post } from '@/lib/types/notion'
import { cn } from '@/lib/utils'

// 3. 상대 경로 (최소화)
import './styles.css'
```

### 경로 별칭 (상대 경로 사용 금지)

```typescript
// ✅ 올바름
import { Button } from '@/components/ui/button'
import { getPublishedPosts } from '@/lib/notion'
import { Post } from '@/lib/types/notion'

// ❌ 금지
import { Button } from '../../../components/ui/button'
```

---

## 8. 환경변수 규칙

- 환경변수는 `src/lib/env.ts`를 통해서만 접근
- `process.env.NOTION_API_KEY`를 컴포넌트나 페이지에서 직접 참조 금지
- `.env.local`에 정의, `.env.local`은 git commit 금지

```typescript
// src/lib/env.ts — 환경변수 검증 (zod 사용)
export const env = {
  NOTION_API_KEY: process.env.NOTION_API_KEY!,
  NOTION_DATABASE_ID: process.env.NOTION_DATABASE_ID!,
}
```

---

## 9. 다중 파일 동기화 규칙

아래 파일 수정 시 반드시 함께 수정해야 하는 파일:

| 수정 파일                    | 함께 수정할 파일                              |
| ---------------------------- | --------------------------------------------- |
| `src/lib/types/notion.ts`    | `src/lib/notion.ts` (타입 반환값 검토)        |
| `src/lib/notion.ts` (함수 시그니처 변경) | 해당 함수를 호출하는 모든 `page.tsx` |
| `src/lib/env.ts`             | `.env.local`, `.env.example` (환경변수 목록)  |
| `src/components/layout/header.tsx` | `src/components/navigation/main-nav.tsx`, `mobile-nav.tsx` |
| `docs/PRD.md` (기능 변경)    | `docs/ROADMAP.md` (태스크 상태 업데이트)      |

---

## 10. 금지 사항

- `any` 타입 사용 금지
- `NEXT_PUBLIC_NOTION_API_KEY` — Notion API 키를 클라이언트에 노출하는 환경변수명 사용 금지
- `'use client'` 컴포넌트에서 Notion API 직접 호출 금지
- `src/components/ui/` 내 컴포넌트를 직접 수정 금지 (shadcn 재생성 시 덮어씀) — 커스터마이징은 래퍼 컴포넌트 생성
- 상대 경로(`../`) import 금지 — 경로 별칭(`@/`) 필수
- `snake_case` 파일명/폴더명 금지
- `process.env` 직접 참조 금지 (반드시 `src/lib/env.ts` 경유)
- 4단계 이상 중첩 컴포넌트 폴더 구조 금지
- 파일 300줄 초과 금지
