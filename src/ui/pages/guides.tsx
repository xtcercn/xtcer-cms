/**
 * 专题落地页 + deals 详情页（SEO 长尾承接）。
 * 结构抄竞品打法：一句话答案 / 目录 / 总表 / 场景选型 / 避坑 / FAQ / 内链矩阵。
 * 符号一律 SVG Icon，不用字符符号。
 */
import type { FC } from 'hono/jsx'
import { SiteShell } from '../Layout'
import { DealCard, PriceText, isFreePrice } from '../components'
import { Icon } from '../icons'
import { GUIDES, type GuideDef } from '../../lib/guides'
import { catLabel } from '../../lib/deal-categories'

const fmtDate = (iso?: string | null) => (iso ? String(iso).slice(0, 10) : '')

export const GuideIndexPage: FC<{ counts: Record<string, number>; schema: any }> = ({ counts, schema }) => (
  <SiteShell
    active="deals"
    title="免费资源专题汇总 - XTcer"
    description="接码平台、免费 API、免费云服务器与免费资源专题：对比总表、场景选型与避坑指南，持续更新。"
    canonicalPath="/guides"
    keywords="免费资源,接码平台,免费API,免费云服务器,免费额度"
    schema={schema}
  >
    <div class="container-xt py-8 pb-14">
      <header class="mb-6">
        <div class="text-xs font-mono-xt uppercase tracking-wider text-[var(--green-text)] mb-1">GUIDES</div>
        <h1 class="font-display text-3xl sm:text-4xl font-bold tracking-tight mb-2">免费资源专题</h1>
        <p class="text-sm text-[var(--text-secondary)] leading-relaxed max-w-2xl">
          按搜索意图整理的专题页：先给一句话答案，再用总表对比，最后按场景选型。数据来自免费福利目录，持续巡检更新。
        </p>
      </header>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        {GUIDES.map((g) => (
          <a href={`/guides/${g.slug}`} class="xt-card xt-card-lift p-5 block">
            <div class="flex items-center justify-between gap-3 mb-2">
              <h2 class="font-display text-lg font-bold">{g.keyword}专题</h2>
              <span class="tone-pill tone-muted font-mono-xt">{counts[g.slug] ?? 0} 条</span>
            </div>
            <p class="text-sm text-[var(--text-secondary)] leading-relaxed">{g.answer}</p>
            <span class="inline-flex items-center gap-1 text-sm text-[var(--primary)] mt-3">
              看对比总表 <Icon name="arrow-right" size={14} />
            </span>
          </a>
        ))}
      </div>
    </div>
  </SiteShell>
)

export interface GuidePageProps {
  guide: GuideDef
  items: any[]
  total: number
  updatedAt: string
  schema: any
  degraded?: boolean
}

export const GuidePage: FC<GuidePageProps> = ({ guide, items, total, updatedAt, schema, degraded }) => (
  <SiteShell
    active="deals"
    title={guide.title(total)}
    description={guide.description(total)}
    canonicalPath={`/guides/${guide.slug}`}
    keywords={`${guide.keyword},免费,对比,推荐,汇总`}
    schema={schema}
    degraded={degraded}
  >
    <div class="container-xt py-8 pb-14">
      <nav class="text-xs text-[var(--text-muted)] mb-4 flex items-center gap-1.5" aria-label="面包屑">
        <a href="/" class="hover:text-[var(--primary)]">首页</a>
        <Icon name="chevron-right" size={12} />
        <a href="/guides" class="hover:text-[var(--primary)]">专题</a>
        <Icon name="chevron-right" size={12} />
        <span>{guide.keyword}</span>
      </nav>

      <header class="mb-6 max-w-3xl">
        <h1 class="font-display text-3xl sm:text-4xl font-bold tracking-tight mb-3">{guide.h1}</h1>
        <div class="text-xs text-[var(--text-muted)] font-mono-xt flex flex-wrap gap-x-4 gap-y-1">
          <span>共 {total} 条在架</span>
          {updatedAt && <span>数据更新于 {fmtDate(updatedAt)}</span>}
          <span>政策以官网为准</span>
        </div>
      </header>

      <section class="xt-card p-5 mb-6 border-l-4" style="border-left-color:var(--green)">
        <h2 class="font-display text-base font-bold mb-1.5 flex items-center gap-2">
          <Icon name="zap" size={16} class="text-[var(--green-text)]" /> 一句话答案
        </h2>
        <p class="text-sm leading-relaxed text-[var(--text-secondary)]">{guide.answer}</p>
      </section>

      <nav class="xt-card p-4 mb-6" aria-label="本页目录">
        <div class="text-xs font-mono-xt uppercase tracking-wider text-[var(--text-muted)] mb-2">本页目录</div>
        <div class="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <a href="#table" class="text-[var(--primary)] hover:underline">对比总表</a>
          <a href="#scenes" class="text-[var(--primary)] hover:underline">按场景选型</a>
          <a href="#pitfalls" class="text-[var(--primary)] hover:underline">避坑清单</a>
          <a href="#faq" class="text-[var(--primary)] hover:underline">常见问题</a>
        </div>
      </nav>

      <div class="max-w-3xl space-y-3 mb-8">
        {guide.intro.map((p) => (
          <p class="text-sm leading-relaxed text-[var(--text-secondary)]">{p}</p>
        ))}
      </div>

      <section id="table" class="mb-10">
        <h2 class="font-display text-2xl font-bold mb-1">{guide.keyword}对比总表</h2>
        <p class="text-xs text-[var(--text-muted)] mb-4">
          按领取难度与价格排序，展示前 {items.length} 条；完整筛选去
          <a href={`/deals?cat=${guide.relatedCat}`} class="text-[var(--primary)] hover:underline"> 免费福利目录 </a>
          。价格与额度实时变动，以下单/领取页为准。
        </p>
        <div class="overflow-x-auto xt-card">
          <table class="w-full text-sm border-collapse min-w-[640px]">
            <thead>
              <tr class="border-b border-[var(--border)] text-left text-xs text-[var(--text-muted)]">
                <th class="py-2.5 px-3 font-medium">排名</th>
                <th class="py-2.5 px-3 font-medium">名称</th>
                <th class="py-2.5 px-3 font-medium">价格/额度</th>
                <th class="py-2.5 px-3 font-medium">说明</th>
                <th class="py-2.5 px-3 font-medium">详情</th>
              </tr>
            </thead>
            <tbody>
              {items.map((d, i) => (
                <tr class="border-b border-[var(--border)] last:border-b-0">
                  <td class="py-2.5 px-3 font-mono-xt text-[var(--text-muted)]">{i + 1}</td>
                  <td class="py-2.5 px-3">
                    <a href={`/deals/item/${d.id}`} class="font-semibold hover:text-[var(--primary)]">
                      {d.provider} {d.product}
                    </a>
                    <div class="text-[11px] text-[var(--text-muted)]">{catLabel(d.category)}</div>
                  </td>
                  <td class="py-2.5 px-3 font-mono-xt whitespace-nowrap"><PriceText price={d.price} /></td>
                  <td class="py-2.5 px-3 text-[var(--text-secondary)]">{(d.config || d.notes || '').slice(0, 80)}</td>
                  <td class="py-2.5 px-3 whitespace-nowrap">
                    <a href={`/deals/item/${d.id}`} class="text-[var(--primary)] hover:underline inline-flex items-center gap-1">
                      查看 <Icon name="arrow-right" size={12} />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="scenes" class="mb-10">
        <h2 class="font-display text-2xl font-bold mb-4">按场景选型</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          {guide.scenes.map((s) => (
            <div class="xt-card p-5">
              <h3 class="font-semibold mb-1 flex items-center gap-2">
                <Icon name="check-circle" size={15} class="text-[var(--green-text)]" /> {s.scene}
              </h3>
              <p class="text-sm text-[var(--text-secondary)] leading-relaxed">
                <strong class="text-[var(--text)]">{s.pick}</strong>。{s.why}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section id="pitfalls" class="mb-10">
        <h2 class="font-display text-2xl font-bold mb-4">避坑清单</h2>
        <ul class="space-y-2.5 max-w-3xl">
          {guide.pitfalls.map((p) => (
            <li class="flex items-start gap-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              <Icon name="alert" size={15} class="text-[var(--orange-text)] shrink-0 mt-0.5" />
              <span>{p}</span>
            </li>
          ))}
        </ul>
      </section>

      <section id="faq" class="mb-10">
        <h2 class="font-display text-2xl font-bold mb-4">常见问题</h2>
        <div class="space-y-3 max-w-3xl">
          {guide.faqs.map((f) => (
            <details class="xt-card p-4">
              <summary class="cursor-pointer font-semibold text-sm">{f.q}</summary>
              <p class="text-sm leading-relaxed text-[var(--text-secondary)] mt-2">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section class="border-t border-[var(--border)] pt-6">
        <h2 class="font-display text-lg font-bold mb-3">接着看</h2>
        <div class="flex flex-wrap gap-2">
          {GUIDES.filter((g) => g.slug !== guide.slug).map((g) => (
            <a href={`/guides/${g.slug}`} class="xt-btn xt-btn-sm rounded-full">
              {g.keyword}专题
            </a>
          ))}
          <a href="/deals" class="xt-btn xt-btn-sm rounded-full">全部免费福利</a>
          <a href={`/deals?cat=${guide.relatedCat}`} class="xt-btn xt-btn-sm rounded-full">
            {catLabel(guide.relatedCat)}分类
          </a>
        </div>
      </section>
    </div>
  </SiteShell>
)

export interface DealDetailProps {
  deal: any
  related: any[]
  likeCounts: Record<string, number>
  likesEnabled: boolean
  schema: any
  degraded?: boolean
}

export const DealDetailPage: FC<DealDetailProps> = ({ deal, related, likeCounts, likesEnabled, schema, degraded }) => {
  const name = `${deal.provider} ${deal.product}`
  const rows: Array<[string, string]> = [
    ['厂商', deal.provider],
    ['产品', deal.product],
    ['分类', catLabel(deal.category)],
    ['价格/额度', deal.price],
    ...(deal.config ? [['配置/说明', deal.config] as [string, string]] : []),
    ...(deal.bandwidth ? [['带宽/流量', deal.bandwidth] as [string, string]] : []),
    ...(deal.region ? [['区域', deal.region === 'cn' ? '国内' : deal.region === 'global' ? '全球' : deal.region] as [string, string]] : []),
    ...(deal.expiry ? [['截止日期', deal.expiry] as [string, string]] : []),
    ...(deal.updated_at ? [['数据更新', fmtDate(deal.updated_at)] as [string, string]] : []),
  ]
  return (
    <SiteShell
      active="deals"
      title={`${name}：${deal.price} 免费额度与领取说明 - XTcer`}
      description={`${name}（${catLabel(deal.category)}）价格/额度 ${deal.price}。${(deal.config || deal.notes || '').slice(0, 90)} 领取前以官网为准。`}
      canonicalPath={`/deals/item/${deal.id}`}
      keywords={`${deal.provider},${deal.product},${catLabel(deal.category)},免费额度`}
      schema={schema}
      degraded={degraded}
    >
      <div class="container-xt py-8 pb-14">
        <nav class="text-xs text-[var(--text-muted)] mb-4 flex items-center gap-1.5" aria-label="面包屑">
          <a href="/" class="hover:text-[var(--primary)]">首页</a>
          <Icon name="chevron-right" size={12} />
          <a href="/deals" class="hover:text-[var(--primary)]">免费福利</a>
          <Icon name="chevron-right" size={12} />
          <a href={`/deals?cat=${deal.category}`} class="hover:text-[var(--primary)]">{catLabel(deal.category)}</a>
          <Icon name="chevron-right" size={12} />
          <span class="truncate">{name}</span>
        </nav>

        <header class="mb-6 max-w-3xl">
          <div class="text-xs font-mono-xt uppercase tracking-wider text-[var(--green-text)] mb-1">{catLabel(deal.category)}</div>
          <h1 class="font-display text-3xl sm:text-4xl font-bold tracking-tight mb-2">{name}</h1>
          <p class="text-sm text-[var(--text-secondary)] leading-relaxed">
            价格/额度 {isFreePrice(deal.price) ? <PriceText price={deal.price} /> : <strong class="text-[var(--text)]">{deal.price}</strong>}
            {deal.config ? `，${deal.config}` : ''}。政策随时变动，领取前请以官网说明为准。
          </p>
          {deal.url && (
            <a
              href={deal.url}
              target="_blank"
              rel="noopener noreferrer"
              data-track={`deal:${deal.id}`}
              data-track-kind="deal"
              data-track-label={name.slice(0, 80)}
              class="xt-btn xt-btn-primary inline-flex items-center gap-1.5 mt-4"
            >
              去官网领取 <Icon name="arrow-up-right" size={14} />
            </a>
          )}
        </header>

        <section class="mb-10 max-w-3xl">
          <h2 class="font-display text-xl font-bold mb-3">条目详情</h2>
          <div class="xt-card overflow-hidden">
            <table class="w-full text-sm border-collapse">
              <tbody>
                {rows.map(([k, v]) => (
                  <tr class="border-b border-[var(--border)] last:border-b-0">
                    <td class="py-2.5 px-4 w-28 text-[var(--text-muted)]">{k}</td>
                    <td class="py-2.5 px-4">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {deal.notes && <p class="text-sm leading-relaxed text-[var(--text-secondary)] mt-4">{deal.notes}</p>}
        </section>

        <section class="mb-10 max-w-3xl">
          <h2 class="font-display text-xl font-bold mb-3">领取前确认</h2>
          <ul class="space-y-2.5">
            {[
              '确认截止日期与有效期，过期额度不补发。',
              '需要绑卡的先确认到期处理与取消路径，设置预算告警。',
              '认准官网域名，谨防同名仿冒站。',
            ].map((p) => (
              <li class="flex items-start gap-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                <Icon name="alert" size={15} class="text-[var(--orange-text)] shrink-0 mt-0.5" />
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </section>

        {related.length > 0 && (
          <section>
            <h2 class="font-display text-xl font-bold mb-4">同分类相关资源</h2>
            <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {related.map((d) => (
                <DealCard
                  deal={d}
                  freebie={d.freebie}
                  categoryLabel={catLabel(d.category)}
                  likeCount={likeCounts[d.id] || 0}
                  likesEnabled={likesEnabled}
                  userActions={true}
                />
              ))}
            </div>
          </section>
        )}

        <section class="border-t border-[var(--border)] pt-6 mt-10">
          <div class="flex flex-wrap gap-2">
            {GUIDES.map((g) => (
              <a href={`/guides/${g.slug}`} class="xt-btn xt-btn-sm rounded-full">
                {g.keyword}专题
              </a>
            ))}
            <a href="/deals" class="xt-btn xt-btn-sm rounded-full">全部免费福利</a>
          </div>
        </section>
      </div>
    </SiteShell>
  )
}
