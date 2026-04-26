'use client'
import { useState } from 'react'
import { Star, ExternalLink, Sparkles, CheckCircle, MessageSquare, Filter } from 'lucide-react'
import { useAppStore } from '@/lib/StoreContext'
import type { GoogleReview } from '@/lib/types'

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <Star key={i} size={14} className={i <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-slate-200 fill-slate-200'} />
      ))}
    </div>
  )
}

const REPLY_TEMPLATES = [
  'この度はご来店いただき、温かいレビューをいただきありがとうございます。またのご来店を心よりお待ちしております。',
  'ご丁寧なレビューをいただきありがとうございます。スタッフ一同、励みになります。引き続きよろしくお願いいたします。',
  'お気づきの点をお伝えいただきありがとうございます。サービス向上に努めてまいります。またの機会にぜひお越しください。',
]

function generateAIReply(review: GoogleReview, storeName: string): string {
  const greeting = `${storeName}にご来店いただき、誠にありがとうございます。`
  if (review.rating >= 4) {
    return `${greeting}温かいお言葉をいただき、スタッフ一同大変励みになっております。またのご来店を心よりお待ちしております。`
  } else if (review.rating === 3) {
    return `${greeting}貴重なご意見をいただきありがとうございます。いただいたご意見を参考に、さらなるサービス向上に努めてまいります。またの機会にぜひお越しください。`
  } else {
    return `${greeting}この度はご不便をおかけし、誠に申し訳ございません。いただいたご意見を真摯に受け止め、改善に取り組んでまいります。ぜひ再度お越しいただき、改善を実感していただければ幸いです。`
  }
}

export default function GoogleReviewsPage() {
  const { stores, reviews, updateReview } = useAppStore()
  const [storeFilter, setStoreFilter] = useState('all')
  const [replyFilter, setReplyFilter] = useState<'all' | 'unreplied' | 'replied'>('all')
  const [ratingFilter, setRatingFilter] = useState<number | 'all'>('all')
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const [bulkModal, setBulkModal] = useState(false)
  const [bulkDraft, setBulkDraft] = useState('')
  const [generating, setGenerating] = useState<string | null>(null)

  const storeName = (storeId: string) => stores.find(s => s.id === storeId)?.name ?? '—'

  // フィルタリング
  const filtered = reviews.filter(r => {
    if (storeFilter !== 'all' && r.storeId !== storeFilter) return false
    if (replyFilter === 'unreplied' && r.hasReply) return false
    if (replyFilter === 'replied' && !r.hasReply) return false
    if (ratingFilter !== 'all' && r.rating !== ratingFilter) return false
    return true
  }).sort((a, b) => b.createTime.localeCompare(a.createTime))

  const unrepliedCount = reviews.filter(r => !r.hasReply).length
  const avgRating = reviews.length > 0
    ? (reviews.reduce((a, r) => a + r.rating, 0) / reviews.length).toFixed(1)
    : '—'

  const toggleSelect = (id: string) => {
    setSelected(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const selectAll = () => {
    const unreplied = filtered.filter(r => !r.hasReply)
    if (selected.size === unreplied.length) {
      setSelected(new Set())
    } else {
      setSelected(new Set(unreplied.map(r => r.reviewId)))
    }
  }

  const setDraft = (reviewId: string, text: string) => {
    setDrafts(prev => ({ ...prev, [reviewId]: text }))
  }

  const handleGenerateAI = async (review: GoogleReview) => {
    setGenerating(review.reviewId)
    await new Promise(r => setTimeout(r, 800))
    const reply = generateAIReply(review, storeName(review.storeId))
    setDraft(review.reviewId, reply)
    setGenerating(null)
  }

  const handleSaveDraft = (reviewId: string) => {
    updateReview(reviewId, { replyDraft: drafts[reviewId] })
  }

  const handleMarkReplied = (reviewId: string) => {
    const text = drafts[reviewId] || reviews.find(r => r.reviewId === reviewId)?.replyDraft || ''
    updateReview(reviewId, { hasReply: true, replyText: text, replyTime: new Date().toISOString() })
    setDrafts(prev => { const next = { ...prev }; delete next[reviewId]; return next })
  }

  const handleBulkGenerate = async () => {
    setGenerating('bulk')
    await new Promise(r => setTimeout(r, 1000))
    const newDrafts: Record<string, string> = {}
    filtered.filter(r => selected.has(r.reviewId)).forEach(r => {
      newDrafts[r.reviewId] = generateAIReply(r, storeName(r.storeId))
    })
    setDrafts(prev => ({ ...prev, ...newDrafts }))
    setGenerating(null)
    setBulkModal(false)
  }

  const handleBulkSetDraft = () => {
    const newDrafts: Record<string, string> = {}
    filtered.filter(r => selected.has(r.reviewId)).forEach(r => {
      newDrafts[r.reviewId] = bulkDraft
    })
    setDrafts(prev => ({ ...prev, ...newDrafts }))
    setBulkDraft('')
    setBulkModal(false)
  }

  const openGoogleReply = (review: GoogleReview) => {
    const store = stores.find(s => s.id === review.storeId)
    const searchQuery = encodeURIComponent(store?.name ?? '')
    window.open(`https://business.google.com/reviews`, '_blank')
  }

  return (
    <div className="p-8 max-w-7xl mx-auto min-h-full">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Google連携 — レビュー管理</h1>
          <p className="text-slate-500 text-sm mt-1">店舗のGoogleレビューを一覧表示・返信文を作成します</p>
        </div>
        {selected.size > 0 && (
          <button
            onClick={() => setBulkModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm"
          >
            <MessageSquare size={16} />
            選択中 {selected.size}件に一括返信
          </button>
        )}
      </div>

      {/* API連携案内 */}
      <div className="mb-5 bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-700 flex items-start gap-3">
        <div className="text-lg">ℹ️</div>
        <div>
          <p className="font-medium mb-0.5">Google Business Profile APIとの連携について</p>
          <p className="text-blue-600 text-xs">現在はサンプルデータを表示しています。本番運用時はGCPプロジェクトのOAuth設定を行うことで実際のレビューを自動取得できます。返信文の作成・管理はこのアプリで行い、「Googleで返信」ボタンから実際の投稿が可能です。</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5 text-center">
          <div className="text-3xl font-bold text-slate-900">{reviews.length}</div>
          <div className="text-sm text-slate-500 mt-1">総レビュー数</div>
        </div>
        <div className="bg-white rounded-xl border border-red-100 shadow-sm p-5 text-center">
          <div className="text-3xl font-bold text-red-600">{unrepliedCount}</div>
          <div className="text-sm text-slate-500 mt-1">未返信</div>
        </div>
        <div className="bg-white rounded-xl border border-yellow-100 shadow-sm p-5 text-center">
          <div className="flex items-center justify-center gap-1.5">
            <div className="text-3xl font-bold text-yellow-600">{avgRating}</div>
            <Star size={20} className="text-yellow-400 fill-yellow-400 mt-1" />
          </div>
          <div className="text-sm text-slate-500 mt-1">平均評価</div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-5">
        <select
          className="border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-600 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          value={storeFilter}
          onChange={e => setStoreFilter(e.target.value)}
        >
          <option value="all">すべての店舗</option>
          {stores.filter(s => reviews.some(r => r.storeId === s.id)).map(s => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>

        <div className="flex border border-slate-200 rounded-lg overflow-hidden bg-white text-sm">
          {(['all', 'unreplied', 'replied'] as const).map(f => (
            <button
              key={f}
              onClick={() => setReplyFilter(f)}
              className={`px-3 py-2 transition-colors ${replyFilter === f ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              {f === 'all' ? 'すべて' : f === 'unreplied' ? `未返信 (${unrepliedCount})` : '返信済み'}
            </button>
          ))}
        </div>

        <div className="flex border border-slate-200 rounded-lg overflow-hidden bg-white text-sm">
          <button onClick={() => setRatingFilter('all')} className={`px-3 py-2 transition-colors ${ratingFilter === 'all' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-50'}`}>全評価</button>
          {[1, 2, 3, 4, 5].map(r => (
            <button key={r} onClick={() => setRatingFilter(ratingFilter === r ? 'all' : r)} className={`px-2.5 py-2 transition-colors flex items-center gap-0.5 ${ratingFilter === r ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-50'}`}>
              {r}<Star size={10} className="fill-current" />
            </button>
          ))}
        </div>

        {filtered.filter(r => !r.hasReply).length > 0 && (
          <button onClick={selectAll} className="px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 bg-white hover:bg-slate-50 transition-colors">
            {selected.size > 0 ? '選択解除' : '未返信を全選択'}
          </button>
        )}
      </div>

      {/* Review List */}
      <div className="space-y-4">
        {filtered.length === 0 && (
          <div className="text-center py-16 bg-white rounded-xl border border-slate-100 text-slate-400">
            <Star size={40} className="mx-auto mb-3 text-slate-200" />
            <div>該当するレビューがありません</div>
          </div>
        )}

        {filtered.map(review => {
          const sName = storeName(review.storeId)
          const draft = drafts[review.reviewId] ?? review.replyDraft ?? ''
          const isSelected = selected.has(review.reviewId)
          const isGenerating = generating === review.reviewId
          const date = new Date(review.createTime).toLocaleDateString('ja-JP', { year: 'numeric', month: 'long', day: 'numeric' })

          return (
            <div key={review.reviewId} className={`bg-white rounded-xl border shadow-sm transition-all ${isSelected ? 'border-indigo-300 ring-1 ring-indigo-200' : 'border-slate-100'}`}>
              <div className="p-5">
                <div className="flex items-start gap-3">
                  {!review.hasReply && (
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleSelect(review.reviewId)}
                      className="mt-1 w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-slate-900">{review.reviewerName}</span>
                          <Stars rating={review.rating} />
                          <span className="text-xs text-slate-400">{date}</span>
                        </div>
                        <span className="text-xs text-indigo-600 font-medium">{sName}</span>
                      </div>
                      {review.hasReply ? (
                        <span className="flex items-center gap-1 text-xs text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full shrink-0">
                          <CheckCircle size={12} /> 返信済み
                        </span>
                      ) : (
                        <span className="text-xs text-red-500 bg-red-50 px-2.5 py-1 rounded-full shrink-0 font-medium">未返信</span>
                      )}
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed mb-3">{review.comment}</p>

                    {review.hasReply && review.replyText && (
                      <div className="bg-slate-50 rounded-lg p-3 border-l-4 border-indigo-300 text-sm text-slate-600 mb-3">
                        <div className="text-xs text-slate-400 mb-1">返信済み内容</div>
                        {review.replyText}
                      </div>
                    )}

                    {/* 返信エリア */}
                    {!review.hasReply && (
                      <div className="space-y-2">
                        <textarea
                          className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                          rows={3}
                          placeholder="返信文を入力、またはAI生成ボタンで自動作成..."
                          value={draft}
                          onChange={e => setDraft(review.reviewId, e.target.value)}
                        />
                        <div className="flex items-center gap-2 flex-wrap">
                          <button
                            onClick={() => handleGenerateAI(review)}
                            disabled={isGenerating}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-lg text-xs font-medium hover:bg-indigo-100 transition-colors disabled:opacity-50"
                          >
                            {isGenerating ? (
                              <><div className="w-3 h-3 border border-indigo-300 border-t-indigo-600 rounded-full animate-spin" />生成中...</>
                            ) : (
                              <><Sparkles size={12} />AIで生成</>
                            )}
                          </button>
                          {REPLY_TEMPLATES.map((tmpl, i) => (
                            <button
                              key={i}
                              onClick={() => setDraft(review.reviewId, tmpl)}
                              className="px-2.5 py-1.5 bg-white border border-slate-200 text-slate-500 rounded-lg text-xs hover:bg-slate-50 transition-colors"
                            >
                              テンプレ{i + 1}
                            </button>
                          ))}
                          <div className="flex-1" />
                          {draft && (
                            <button
                              onClick={() => handleMarkReplied(review.reviewId)}
                              className="px-3 py-1.5 bg-slate-100 text-slate-600 rounded-lg text-xs font-medium hover:bg-slate-200"
                            >
                              返信済みとしてマーク
                            </button>
                          )}
                          <button
                            onClick={() => openGoogleReply(review)}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-medium hover:bg-emerald-700 transition-colors"
                          >
                            <ExternalLink size={12} />
                            Googleで返信
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Bulk Reply Modal */}
      {bulkModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-lg">
            <h3 className="font-bold text-slate-900 mb-2">
              {selected.size}件に一括返信
            </h3>
            <p className="text-sm text-slate-500 mb-4">
              選択したレビューに返信文を作成します。AIで個別生成するか、共通の返信文を設定できます。
            </p>
            <div className="space-y-3">
              <button
                onClick={handleBulkGenerate}
                disabled={generating === 'bulk'}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50"
              >
                {generating === 'bulk' ? (
                  <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />AIが個別生成中...</>
                ) : (
                  <><Sparkles size={16} />AIで個別に返信文を生成</>
                )}
              </button>
              <div className="text-center text-xs text-slate-400">または</div>
              <div>
                <textarea
                  className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                  rows={4}
                  placeholder="全件共通の返信文を入力..."
                  value={bulkDraft}
                  onChange={e => setBulkDraft(e.target.value)}
                />
                <button
                  onClick={handleBulkSetDraft}
                  disabled={!bulkDraft}
                  className="w-full mt-2 px-4 py-2.5 bg-slate-100 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-200 transition-colors disabled:opacity-40"
                >
                  この返信文を{selected.size}件に適用
                </button>
              </div>
            </div>
            <button onClick={() => setBulkModal(false)} className="w-full mt-3 px-4 py-2 text-slate-500 text-sm hover:text-slate-700">
              キャンセル
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
