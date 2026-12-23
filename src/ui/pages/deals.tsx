/**
 * 免费福利 & 云服务优惠目录页（保留 42e6bf0 过期节日隐藏逻辑 + 服务端分页/排序/筛选）。
 */
import type { FC } from 'hono/jsx'
import { SiteShell } from '../Layout'
import { DealCard, DealsTable, FeedbackBox, FestivalBanner, Pagination } from '../components'
import { DIFFICULTY_META, REFERENCE_META } from '../../data/deal-curation'
import { FESTIVALS, isFestivalActive, type Festival } from '../../data/festivals'
import { FREEBIE_META } from '../../lib/freebie'
import { catLabel } from '../../lib/deal-categories'
import { Icon } from '../icons'

export interface DealsPageProps {
  view: string
  sort: string
  sortHint: string
  freeTab: string
  cat: string
  isReferenceTab: boolean
  isFestivalTab: boolean
  festivalMeta: Festival | null
  festivalCounts: Record<string, number>
  freeTabs: ReadonlyArray<{ key: string; label: string; count: number }>
  categories: string[]
  groupedSections: Array<{ key: string; meta: { label: string; desc: string }; items: any[] }> | null
  pageItems: any[]
  page: number
  totalPages: number
  total: number
  pageSize: number
  likeCounts: Record<string, number>
  likesEnabled: boolean
  saltReady: boolean
  schema: Record<string, any> | Record<string, any>[]
  makeUrl: (overrides?: { view?: string; sort?: string; f?: string; cat?: string; page?: number }) => string
  searchQuery?: string
  searchExpanded?: string[]
  degraded?: boolean
}

const SORT_OPTIONS = [
  { key: 'difficulty', label: '容易领优先' },
  { key: 'price', label: '价格从低到高' },
  { key: 'payment', label: '支付友好' },
  { key: 'provider', label: '按厂商' },
] as const

export const DealsPage: FC<DealsPageProps> = (props) => {
  const {
    view, sort, sortHint, freeTab, cat, isReferenceTab, isFestivalTab, festivalMeta,
    festivalCounts, freeTabs, categories, groupedSections, pageItems, page, totalPages,
    total, pageSize, likeCounts, likesEnabled, saltReady, schema, makeUrl, degraded, searchQuery = '', searchExpanded = [],
  } = props

  const catName = cat && !isReferenceTab && !isFestivalTab ? catLabel(cat) : ''
  const pageTitle = catName
    ? `${catName}免费资源 · 免费额度与试用 - XTcer`
    : page > 1
      ? `免费福利 第 ${page} 页 - XTcer`
      : '免费福利 · 云服务免费额度 · 免费API与接码平台 - XTcer'
  const activeFestivals = FESTIVALS.filter((f) => isFestivalActive(f))

  return (
    <SiteShell
      active="deals"
      title={pageTitle}
      description={catName ? `精选可领的${catName}免费资源、免费额度与限时试用，共 ${total} 条，按领取难度与支付友好度排序，政策以官网为准。` : '精选 0 元可领的云服务器、免费额度、AI Token、免费 API、接码平台与限时试用，按领取难度与支付友好度排序。'}
      canonicalPath={catName ? `/deals?cat=${cat}` : '/deals'}
      keywords="免费资源,免费额度,免费API,接码平台,云服务器,AI Token,白嫖"
      noIndex={!!searchQuery}
      schema={schema}
      degraded={degraded}
    >
      <div class="container-xt py-8 pb-14">
        <header class="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div class="max-w-2xl">
            <div class="text-xs font-mono-xt uppercase tracking-wider text-[var(--green-text)] mb-1">CLOUD FREEBIES &amp; DEALS</div>
            <h1 class="font-display text-3xl sm:text-4xl font-bold tracking-tight mb-2">免费福利与云服务优惠</h1>
            <p class="text-sm text-[var(--text-secondary)] leading-relaxed">
              默认按 <strong class="text-[var(--text)]">完全免费 / 免费额度 / 限时试用</strong> 排序，越好领越靠前；付费高性价比套餐归入独立标签，互不干扰。
            </p>
          </div>
          <div class="text-xs text-[var(--text-muted)] font-mono-xt">
            共筛选出 <strong class="text-[var(--text)]">{total}</strong> 条有效资源
          </div>
        </header>

        <nav class="flex flex-wrap gap-2 mb-5" aria-label="专题">
          <a href="/guides/sms-verification-platforms" class="xt-btn xt-btn-sm rounded-full">接码平台专题</a>
          <a href="/guides/free-ai-api-credits" class="xt-btn xt-btn-sm rounded-full">免费API专题</a>
          <a href="/guides/free-cloud-server" class="xt-btn xt-btn-sm rounded-full">免费云服务器专题</a>
          <a href="/guides/free-resources" class="xt-btn xt-btn-sm rounded-full">免费资源专题</a>
        </nav>

        <form class="xt-deals-search" method="get" action="/deals" role="search">
          <input type="search" name="q" value={searchQuery} placeholder="搜索福利：5sim / 接码 / 免费 API…" aria-label="搜索福利" enterkeyhint="search" />
          <button type="submit">搜索</button>
          {searchQuery && <a href="/deals" style="align-self:center;font-size:14px">清除</a>}
        </form>
        {searchQuery && (
          <section class="xt-search-results" id="xt-search-results">
            <h2>搜索「{searchQuery}」</h2>
            <div class="xt-sr-meta">
              共 {total} 条福利结果{searchExpanded.length ? `（含同义词扩展：${searchExpanded.join('、')}）` : ''}
            </div>
            {total === 0 && (
              <p>
                没有找到「{searchQuery}」相关福利，试试：<a href="/deals?q=%E6%8E%A5%E7%A0%81">接码</a> ·{' '}
                <a href="/deals?q=%E5%85%8D%E8%B4%B9">免费</a> · <a href="/deals?q=api">API</a>
              </p>
            )}
          </section>
        )}

        <FestivalBanner />

        {/* Filter & Sort Toolbar */}
        <div class="xt-card p-3.5 mb-5 space-y-3">
          {/* Primary Freebie Tier Tabs */}
          <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {freeTabs.map((t) => {
              const active = freeTab === t.key && !isReferenceTab && !isFestivalTab
              return (
                <a
                  href={makeUrl({ f: t.key, cat: '', page: 1 })}
                  class={`xt-btn xt-btn-sm rounded-full ${active ? (t.key === 'paid' ? 'xt-btn-primary' : 'xt-btn-green') : ''}`}
                >
                  <span>{t.label}</span>
                  <span class="font-mono-xt opacity-75 text-[11px]">{t.count}</span>
                </a>
              )
            })}
          </div>

          {/* Sub Category Tabs + Active Festivals */}
          <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-2.5 border-t border-[var(--border)]">
            <a
              href={makeUrl({ cat: '', page: 1 })}
              class={`xt-btn xt-btn-xs ${!cat && !isReferenceTab ? 'xt-btn-primary' : ''}`}
            >
              全部分类
            </a>
            {activeFestivals.map((f) => (
              <a
                href={makeUrl({ cat: `festival-${f.id}`, page: 1 })}
                class={`xt-btn xt-btn-xs ${cat === `festival-${f.id}` ? 'xt-btn-primary' : ''}`}
              >
                <Icon name={f.icon} size={13} /> {f.label} <span class="font-mono-xt opacity-75">{festivalCounts[f.id] ?? 0}</span>
              </a>
            ))}
            {categories.map((c) => (
              <a
                href={makeUrl({ cat: c, page: 1 })}
                class={`xt-btn xt-btn-xs ${cat === c ? 'xt-btn-primary' : ''}`}
              >
                {catLabel(c)}
              </a>
            ))}
            <a
              href={makeUrl({ cat: 'reference', page: 1 })}
              class={`xt-btn xt-btn-xs border-dashed ${isReferenceTab ? 'xt-btn-primary' : ''}`}
            >
              大厂标准价
            </a>
          </div>

          {/* View Switch + Sort Controls */}
          <div class="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-[var(--border)]">
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="text-xs text-[var(--text-muted)] mr-1">排序</span>
              {SORT_OPTIONS.map((o) => (
                <a
                  href={makeUrl({ sort: o.key, page: 1 })}
                  class={`xt-btn xt-btn-xs ${sort === o.key ? 'xt-btn-primary' : 'xt-btn-ghost'}`}
                >
                  {o.label}
                </a>
              ))}
            </div>

            <div class="inline-flex items-center gap-1 p-0.5 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)]">
              <a
                href={makeUrl({ view: 'card', page: 1 })}
                class={`px-2.5 py-1 rounded-md text-xs font-medium ${view === 'card' ? 'bg-[var(--surface)] text-[var(--text)] shadow-sm' : 'text-[var(--text-muted)]'}`}
              >
                卡片
              </a>
              <a
                href={makeUrl({ view: 'table', page: 1 })}
                class={`px-2.5 py-1 rounded-md text-xs font-medium ${view === 'table' ? 'bg-[var(--surface)] text-[var(--text)] shadow-sm' : 'text-[var(--text-muted)]'}`}
              >
                表格
              </a>
            </div>
          </div>

          {sortHint && <p class="text-[11px] text-[var(--text-muted)]">{sortHint}</p>}
        </div>

        {/* Context Banner for Festival or Reference */}
        {isFestivalTab && festivalMeta && (
          <div class="mb-5 pb-3 border-b border-[var(--border)]">
            <h2 class="font-display text-xl font-bold mb-1"><Icon name={festivalMeta.icon} size={18} /> {festivalMeta.label} 专区 ({total})</h2>
            <p class="text-xs text-[var(--text-secondary)]">{festivalMeta.slogan}。窗口期结束会保留常驻优惠，节日价以官网为准。</p>
          </div>
        )}

        {isReferenceTab && (
          <div class="mb-5 pb-3 border-b border-[var(--border)]">
            <h2 class="font-display text-xl font-bold mb-1">{REFERENCE_META.label} ({total})</h2>
            <p class="text-xs text-[var(--text-secondary)]">{REFERENCE_META.desc}</p>
          </div>
        )}

        {/* Table or Grouped Card Grid */}
        {view === 'table' ? (
          <DealsTable
            items={pageItems}
            catLabel={catLabel}
            sort={sort}
            hrefForSort={(s) => makeUrl({ sort: s, page: 1 })}
          />
        ) : groupedSections ? (
          <div class="space-y-8">
            {groupedSections.map((sec) => (
              <section>
                <div class="flex flex-wrap items-baseline justify-between gap-2 pb-2.5 mb-3.5 border-b border-[var(--border)]">
                  <div class="flex items-center gap-2">
                    <h2 class="font-display text-lg font-bold">{sec.meta.label}</h2>
                    <span class="tone-pill tone-muted font-mono-xt">{sec.items.length}</span>
                  </div>
                  <p class="text-xs text-[var(--text-muted)]">{sec.meta.desc}</p>
                </div>
                <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {sec.items.map((deal) => (
                    <DealCard
                      deal={deal}
                      freebie={deal.freebie}
                      categoryLabel={catLabel(deal.category)}
                      likeCount={likeCounts[deal.id] || 0}
                      likesEnabled={likesEnabled}
                      userActions={true}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : pageItems.length > 0 ? (
          <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {pageItems.map((deal) => (
              <DealCard
                deal={deal}
                freebie={deal.freebie}
                categoryLabel={catLabel(deal.category)}
                likeCount={likeCounts[deal.id] || 0}
                likesEnabled={likesEnabled}
                userActions={true}
              />
            ))}
          </div>
        ) : (
          <div class="xt-card p-12 text-center text-sm text-[var(--text-muted)]">
            该筛选条件下暂无可领福利，试试切换其他分类。
          </div>
        )}

        <Pagination
          page={page}
          totalPages={totalPages}
          total={total}
          pageSize={pageSize}
          hrefFor={(n) => makeUrl({ page: n })}
        />

        <div class="mt-8 p-4 rounded-[var(--radius)] bg-[var(--bg-subtle)] border border-[var(--border)] text-xs text-[var(--text-muted)] leading-relaxed space-y-1">
          <p>
            免费额度与试用政策随时变动，领取前请以云厂商官网说明为准。标注「{DIFFICULTY_META.hard.label}」的资源不保证注册通过，建议先读{' '}
            <a href="/posts/df92ea33-2962-4531-acf2-9c57c433b7fb" class="text-[var(--primary)] hover:underline">免费云额度注册避坑指南</a>。
          </p>
          <p>
            域名类优惠请重点关注续费价格；需要国内网站备案请优先选择国内注册商（阿里云 / 腾讯云 / 百度智能云）。
          </p>
        </div>

        <FeedbackBox enabled={saltReady} />
      </div>
    </SiteShell>
  )
}

export { FREEBIE_META }
