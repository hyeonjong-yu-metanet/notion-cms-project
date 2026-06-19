import Link from 'next/link'
import { Footer } from '@/components/layout/footer'
import { Header } from '@/components/layout/header'
import { Button } from '@/components/ui/button'

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        {/* 히어로 섹션 */}
        <section className="border-b py-20">
          <div className="container mx-auto max-w-4xl px-4 text-center">
            <h1 className="mb-4 text-4xl font-bold tracking-tight sm:text-5xl">
              안녕하세요, 개발 블로그입니다
            </h1>
            <p className="text-muted-foreground mb-8 text-lg">
              Notion으로 작성한 개발 이야기를 공유합니다.
            </p>
            <Link href="/blog">
              <Button size="lg">글 전체 보기</Button>
            </Link>
          </div>
        </section>

        {/* 최근 글 섹션 */}
        <section className="py-16">
          <div className="container mx-auto max-w-4xl px-4">
            <div className="mb-8 flex items-center justify-between">
              <h2 className="text-2xl font-bold">최근 글</h2>
              <Link
                href="/blog"
                className="text-muted-foreground hover:text-foreground text-sm transition-colors"
              >
                전체 보기 →
              </Link>
            </div>
            {/* TODO: Notion API 연동 후 PostCard 컴포넌트로 교체 */}
            <p className="text-muted-foreground py-12 text-center">
              Notion API 연동 후 글 목록이 표시됩니다.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
