'use client'
import { useState, useRef } from 'react'
import Link from 'next/link'
import { Plus, Upload, Search, ChevronRight } from 'lucide-react'
import { useAppStore } from '@/lib/StoreContext'
import { STATUS_CONFIG } from '@/lib/constants'
import type { Store, StoreStatus } from '@/lib/types'

const STATUS_LABEL = Object.fromEntries(Object.entries(STATUS_CONFIG).map(([k, v]) => [k, v.label])) as Record<StoreStatus, string>
const STATUS_COLOR = Object.fromEntries(Object.entries(STATUS_CONFIG).map(([k, v]) => [k, `${v.color} ${v.bg}`])) as Record<StoreStatus, string>

// CSVの列名 → Storeプロパティのマッピング
const CSV_HEADER_MAP: Record<string, keyof Omit<Store, 'id' | 'createdAt' | 'updatedAt'>> = {
  '店舗名': 'name', '代表者名': 'ownerName', '国籍': 'ownerNationality',
  '電話番号': 'phone', 'メールアドレス': 'email', '住所': 'address',
  '料理ジャンル': 'cuisine', '席数': 'seats', '契約日': 'posContractDate',
  '契約プラン': 'contractPlan', '月商': 'monthlyRevenue',
  'ステータス': 'status', '担当スタッフ': 'assignedStaff', '備考': 'notes',
}

export default function StoresPage() {
  const { stores, importStores } = useAppStore()
  const [search, setSearch] = useState('')
  const [csvPreview, setCsvPreview] = useState<Partial<Store>[] | null>(null)
  const [csvError, setCsvError] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  const filtered = stores.filter(s =>
    s.name.includes(search) || s.ownerName.includes(search) || s.cuisine.includes(search)
  )

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setCsvError('')
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const text = ev.target?.result as string
        const lines = text.split('\n').filter(l => l.trim())
        if (lines.length < 2) { setCsvError('データが見つかりません'); return }
        const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''))
        const rows = lines.slice(1).map(line => {
          const cols = line.split(',').map(c => c.trim().replace(/^"|"$/g, ''))
          const row: Partial<Store> = {
            seats: 0, monthlyRevenue: 0, status: 'onboarding',
            notes: '', assignedStaff: '', contractPlan: '', posContractDate: '',
          }
          headers.forEach((h, i) => {
            const key = CSV_HEADER_MAP[h]
            if (key && cols[i]) {
              if (key === 'seats' || key === 'monthlyRevenue') {
                (row as Record<string, unknown>)[key] = Number(cols[i])
              } else {
                (row as Record<string, unknown>)[key] = cols[i]
              }
            }
          })
          return row
        })
        setCsvPreview(rows)
      } catch {
        setCsvError('CSVの読み込みに失敗しました')
      }
    }
    reader.readAsText(file, 'UTF-8')
  }

  const handleImport = () => {
    if (!csvPreview) return
    const valid = csvPreview.filter(r => r.name) as Omit<Store, 'id' | 'createdAt' | 'updatedAt'>[]
    importStores(valid)
    setCsvPreview(null)
    if (fileRef.current) fileRef.current.value = ''
  }

  return (
    <div className="p-8 max-w-7xl mx-auto min-h-full">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">店舗管理</h1>
          <p className="text-slate-500 text-sm mt-1">登録店舗数: {stores.length}件</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => fileRef.current?.click()}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm hover:bg-slate-50 transition-colors"
          >
            <Upload size={16} />
            CSVインポート
          </button>
          <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={handleFileChange} />
          <Link
            href="/stores/new"
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700 transition-colors"
          >
            <Plus size={16} />
            店舗を追加
          </Link>
        </div>
      </div>

      {/* CSV Preview */}
      {csvPreview && (
        <div className="mb-6 bg-white rounded-xl shadow-sm border border-indigo-200 p-5">
          <h3 className="font-bold text-slate-900 mb-3">CSVプレビュー（{csvPreview.length}件）</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left py-2 px-3 text-slate-500 font-medium">店舗名</th>
                  <th className="text-left py-2 px-3 text-slate-500 font-medium">代表者名</th>
                  <th className="text-left py-2 px-3 text-slate-500 font-medium">国籍</th>
                  <th className="text-left py-2 px-3 text-slate-500 font-medium">料理ジャンル</th>
                </tr>
              </thead>
              <tbody>
                {csvPreview.map((r, i) => (
                  <tr key={i} className="border-b border-slate-50">
                    <td className="py-2 px-3 font-medium text-slate-900">{r.name || '—'}</td>
                    <td className="py-2 px-3 text-slate-600">{r.ownerName || '—'}</td>
                    <td className="py-2 px-3 text-slate-600">{r.ownerNationality || '—'}</td>
                    <td className="py-2 px-3 text-slate-600">{r.cuisine || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex gap-3 mt-4">
            <button onClick={handleImport} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700">
              インポート実行
            </button>
            <button onClick={() => setCsvPreview(null)} className="px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-lg text-sm hover:bg-slate-50">
              キャンセル
            </button>
          </div>
        </div>
      )}

      {csvError && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{csvError}</div>
      )}

      {/* Search */}
      <div className="relative mb-4">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder="店舗名・オーナー名・料理ジャンルで検索..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 uppercase tracking-wide">店舗名</th>
              <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 uppercase tracking-wide">代表者</th>
              <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 uppercase tracking-wide">料理ジャンル</th>
              <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 uppercase tracking-wide">ステータス</th>
              <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 uppercase tracking-wide">担当者</th>
              <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 uppercase tracking-wide">月商</th>
              <th className="py-3 px-4"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filtered.map(store => (
              <tr key={store.id} className="hover:bg-slate-50 transition-colors">
                <td className="py-3.5 px-4">
                  <div className="font-medium text-slate-900">{store.name}</div>
                  <div className="text-xs text-slate-400 mt-0.5">{store.address}</div>
                </td>
                <td className="py-3.5 px-4">
                  <div className="text-sm text-slate-700">{store.ownerName}</div>
                  <div className="text-xs text-slate-400">{store.ownerNationality}</div>
                </td>
                <td className="py-3.5 px-4 text-sm text-slate-600">{store.cuisine}</td>
                <td className="py-3.5 px-4">
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${STATUS_COLOR[store.status]}`}>
                    {STATUS_LABEL[store.status]}
                  </span>
                </td>
                <td className="py-3.5 px-4 text-sm text-slate-600">{store.assignedStaff}</td>
                <td className="py-3.5 px-4 text-sm text-slate-700 font-medium">
                  ¥{store.monthlyRevenue.toLocaleString()}
                </td>
                <td className="py-3.5 px-4">
                  <Link href={`/stores/${store.id}`} className="flex items-center text-indigo-600 hover:text-indigo-800 text-sm font-medium gap-1">
                    詳細 <ChevronRight size={14} />
                  </Link>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="py-12 text-center text-slate-400 text-sm">
                  該当する店舗がありません
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
