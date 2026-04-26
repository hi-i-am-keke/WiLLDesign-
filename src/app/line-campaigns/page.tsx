'use client'
import { useState } from 'react'
import { Plus, MessageSquare } from 'lucide-react'
import { useAppStore } from '@/lib/StoreContext'

export default function LineCampaignsPage() {
  const { stores, campaigns, addCampaign } = useAppStore()
  const [storeFilter, setStoreFilter] = useState('all')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    storeId: '', campaignName: '', couponContent: '',
    deliveryCount: '', couponUsageCount: '', deliveryDate: '',
    targetSegment: '全友だち', notes: '',
  })

  const filtered = storeFilter === 'all' ? campaigns : campaigns.filter(c => c.storeId === storeFilter)
  const sorted = [...filtered].sort((a, b) => b.deliveryDate.localeCompare(a.deliveryDate))

  const totalDelivery = filtered.reduce((a, c) => a + c.deliveryCount, 0)
  const totalUsage    = filtered.reduce((a, c) => a + c.couponUsageCount, 0)
  const avgRate = totalDelivery > 0 ? ((totalUsage / totalDelivery) * 100).toFixed(1) : '0.0'

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.storeId || !form.campaignName || !form.deliveryDate) return
    addCampaign({
      storeId: form.storeId,
      campaignName: form.campaignName,
      couponContent: form.couponContent,
      deliveryCount: Number(form.deliveryCount) || 0,
      couponUsageCount: Number(form.couponUsageCount) || 0,
      deliveryDate: form.deliveryDate,
      targetSegment: form.targetSegment,
      notes: form.notes,
    })
    setForm({ storeId: '', campaignName: '', couponContent: '', deliveryCount: '', couponUsageCount: '', deliveryDate: '', targetSegment: '全友だち', notes: '' })
    setShowForm(false)
  }

  const FIELD = 'border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full bg-white'

  return (
    <div className="p-8 max-w-7xl mx-auto min-h-full">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">LINE施策管理</h1>
          <p className="text-slate-500 text-sm mt-1">配信施策とクーポン効果を管理します</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700 transition-colors">
          <Plus size={16} />施策を登録
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5 text-center">
          <div className="text-3xl font-bold text-slate-900">{filtered.length}</div>
          <div className="text-sm text-slate-500 mt-1">施策数</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5 text-center">
          <div className="text-3xl font-bold text-indigo-600">{totalDelivery.toLocaleString()}</div>
          <div className="text-sm text-slate-500 mt-1">総配信数</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5 text-center">
          <div className="text-3xl font-bold text-emerald-600">{avgRate}%</div>
          <div className="text-sm text-slate-500 mt-1">平均クーポン利用率</div>
        </div>
      </div>

      {/* Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-indigo-200 shadow-sm p-6 mb-6">
          <h3 className="font-bold text-slate-900 mb-4">新しい施策を登録</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-slate-600 mb-1.5">対象店舗 <span className="text-red-500">*</span></label>
              <select required className={FIELD} value={form.storeId} onChange={e => setForm(p => ({ ...p, storeId: e.target.value }))}>
                <option value="">店舗を選択</option>
                {stores.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm text-slate-600 mb-1.5">配信日 <span className="text-red-500">*</span></label>
              <input required type="date" className={FIELD} value={form.deliveryDate} onChange={e => setForm(p => ({ ...p, deliveryDate: e.target.value }))} />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm text-slate-600 mb-1.5">施策名 <span className="text-red-500">*</span></label>
              <input required className={FIELD} placeholder="例: 春の満喫セット特別クーポン" value={form.campaignName} onChange={e => setForm(p => ({ ...p, campaignName: e.target.value }))} />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm text-slate-600 mb-1.5">クーポン内容</label>
              <input className={FIELD} placeholder="例: ランチセット20%OFF（3月15日〜31日）" value={form.couponContent} onChange={e => setForm(p => ({ ...p, couponContent: e.target.value }))} />
            </div>
            <div>
              <label className="block text-sm text-slate-600 mb-1.5">配信数</label>
              <input type="number" className={FIELD} placeholder="例: 500" min="0" value={form.deliveryCount} onChange={e => setForm(p => ({ ...p, deliveryCount: e.target.value }))} />
            </div>
            <div>
              <label className="block text-sm text-slate-600 mb-1.5">クーポン利用数</label>
              <input type="number" className={FIELD} placeholder="例: 80" min="0" value={form.couponUsageCount} onChange={e => setForm(p => ({ ...p, couponUsageCount: e.target.value }))} />
            </div>
            <div>
              <label className="block text-sm text-slate-600 mb-1.5">配信対象</label>
              <select className={FIELD} value={form.targetSegment} onChange={e => setForm(p => ({ ...p, targetSegment: e.target.value }))}>
                <option>全友だち</option>
                <option>リピーター</option>
                <option>新規</option>
                <option>セグメント配信</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-slate-600 mb-1.5">備考</label>
              <input className={FIELD} placeholder="特記事項" value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} />
            </div>
          </div>
          <div className="flex gap-2 mt-5">
            <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700">登録する</button>
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-lg text-sm hover:bg-slate-50">キャンセル</button>
          </div>
        </form>
      )}

      {/* Filter */}
      <div className="flex items-center gap-3 mb-4">
        <select className="border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-600 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500" value={storeFilter} onChange={e => setStoreFilter(e.target.value)}>
          <option value="all">すべての店舗</option>
          {stores.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>

      {/* Campaign List */}
      {sorted.length === 0 ? (
        <div className="text-center py-16 text-slate-400 bg-white rounded-xl border border-slate-100">
          <MessageSquare size={40} className="mx-auto mb-3 text-slate-200" />
          <div>LINE施策がまだ登録されていません</div>
        </div>
      ) : (
        <div className="space-y-3">
          {sorted.map(c => {
            const rate = c.deliveryCount > 0 ? ((c.couponUsageCount / c.deliveryCount) * 100).toFixed(1) : '0.0'
            const rateNum = parseFloat(rate)
            const store = stores.find(s => s.id === c.storeId)

            return (
              <div key={c.id} className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h4 className="font-bold text-slate-900">{c.campaignName}</h4>
                    <p className="text-xs text-slate-400 mt-0.5">{store?.name} · {c.deliveryDate} · {c.targetSegment}</p>
                  </div>
                  <div className={`text-lg font-bold px-3 py-1 rounded-lg ${rateNum >= 20 ? 'text-emerald-700 bg-emerald-50' : rateNum >= 10 ? 'text-indigo-700 bg-indigo-50' : 'text-slate-600 bg-slate-100'}`}>
                    {rate}%
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 mb-3">
                  <div className="bg-slate-50 rounded-lg p-3 text-center">
                    <div className="text-xl font-bold text-slate-900">{c.deliveryCount.toLocaleString()}</div>
                    <div className="text-xs text-slate-500 mt-0.5">配信数</div>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-3 text-center">
                    <div className="text-xl font-bold text-indigo-600">{c.couponUsageCount.toLocaleString()}</div>
                    <div className="text-xs text-slate-500 mt-0.5">クーポン利用数</div>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-3 text-center">
                    <div className="text-xl font-bold text-emerald-600">{rate}%</div>
                    <div className="text-xs text-slate-500 mt-0.5">利用率</div>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mb-3">
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${rateNum >= 20 ? 'bg-emerald-500' : rateNum >= 10 ? 'bg-indigo-500' : 'bg-slate-400'}`}
                      style={{ width: `${Math.min(rateNum * 2, 100)}%` }}
                    />
                  </div>
                  <div className="text-xs text-slate-400 mt-1 text-right">利用率: {rate}%</div>
                </div>

                {c.couponContent && <p className="text-sm text-slate-600"><span className="font-medium text-slate-700">内容:</span> {c.couponContent}</p>}
                {c.notes && <p className="text-xs text-slate-400 mt-1.5">{c.notes}</p>}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
