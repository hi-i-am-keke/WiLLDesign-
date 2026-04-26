'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Save } from 'lucide-react'
import { useAppStore } from '@/lib/StoreContext'
import { ALL_STATUS_OPTIONS } from '@/lib/constants'
import type { StoreStatus } from '@/lib/types'

const CUISINE_OPTIONS = ['中華料理', '韓国料理', 'ベトナム料理', 'タイ料理', '台湾料理', '日本料理', 'インド料理', 'その他']
const PLAN_OPTIONS = ['ベーシック', 'スタンダード', 'プレミアム', '補助金申請中', '補助金適用']
const STATUS_OPTIONS = ALL_STATUS_OPTIONS
const STAFF_OPTIONS = ['田中 花子', '山田 太郎', '鈴木 一郎']

const FIELD = 'border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent w-full bg-white'
const LABEL = 'block text-sm font-medium text-slate-700 mb-1.5'

export default function NewStorePage() {
  const router = useRouter()
  const { addStore } = useAppStore()
  const [form, setForm] = useState({
    name: '', ownerName: '', ownerNationality: '', phone: '', email: '',
    address: '', cuisine: '中華料理', seats: '', posContractDate: '',
    contractPlan: 'スタンダード', monthlyRevenue: '', status: 'onboarding' as StoreStatus,
    assignedStaff: '田中 花子', notes: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const set = (k: string, v: string) => setForm(prev => ({ ...prev, [k]: v }))

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.name.trim())           e.name = '店舗名は必須です'
    if (!form.ownerName.trim())      e.ownerName = '代表者名は必須です'
    if (!form.ownerNationality.trim()) e.ownerNationality = '国籍は必須です'
    if (!form.posContractDate)       e.posContractDate = '契約日は必須です'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    addStore({
      ...form,
      seats: Number(form.seats) || 0,
      monthlyRevenue: Number(form.monthlyRevenue) || 0,
    })
    router.push('/stores')
  }

  return (
    <div className="p-8 max-w-7xl mx-auto min-h-full">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/stores" className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
          <ArrowLeft size={18} className="text-slate-600" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">店舗を追加</h1>
          <p className="text-slate-500 text-sm mt-0.5">新しい店舗の基本情報を入力してください</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl">
        {/* 基本情報 */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
          <h2 className="text-base font-bold text-slate-900 mb-5 pb-3 border-b border-slate-100">基本情報</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="md:col-span-2">
              <label className={LABEL}>店舗名 <span className="text-red-500">*</span></label>
              <input className={FIELD} value={form.name} onChange={e => set('name', e.target.value)} placeholder="例: 龍華飯店" />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
            </div>
            <div>
              <label className={LABEL}>代表者名 <span className="text-red-500">*</span></label>
              <input className={FIELD} value={form.ownerName} onChange={e => set('ownerName', e.target.value)} placeholder="例: 王 明" />
              {errors.ownerName && <p className="text-red-500 text-xs mt-1">{errors.ownerName}</p>}
            </div>
            <div>
              <label className={LABEL}>国籍 <span className="text-red-500">*</span></label>
              <input className={FIELD} value={form.ownerNationality} onChange={e => set('ownerNationality', e.target.value)} placeholder="例: 中国" />
              {errors.ownerNationality && <p className="text-red-500 text-xs mt-1">{errors.ownerNationality}</p>}
            </div>
            <div>
              <label className={LABEL}>電話番号</label>
              <input className={FIELD} value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="例: 03-1234-5678" />
            </div>
            <div>
              <label className={LABEL}>メールアドレス</label>
              <input className={FIELD} type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="例: owner@restaurant.jp" />
            </div>
            <div className="md:col-span-2">
              <label className={LABEL}>住所</label>
              <input className={FIELD} value={form.address} onChange={e => set('address', e.target.value)} placeholder="例: 東京都新宿区歌舞伎町1-2-3" />
            </div>
          </div>
        </div>

        {/* 経営情報 */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
          <h2 className="text-base font-bold text-slate-900 mb-5 pb-3 border-b border-slate-100">経営情報</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className={LABEL}>料理ジャンル</label>
              <select className={FIELD} value={form.cuisine} onChange={e => set('cuisine', e.target.value)}>
                {CUISINE_OPTIONS.map(o => <option key={o}>{o}</option>)}
              </select>
            </div>
            <div>
              <label className={LABEL}>席数</label>
              <input className={FIELD} type="number" value={form.seats} onChange={e => set('seats', e.target.value)} placeholder="例: 30" min="0" />
            </div>
            <div>
              <label className={LABEL}>月商（円）</label>
              <input className={FIELD} type="number" value={form.monthlyRevenue} onChange={e => set('monthlyRevenue', e.target.value)} placeholder="例: 2000000" min="0" />
            </div>
          </div>
        </div>

        {/* 契約情報 */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
          <h2 className="text-base font-bold text-slate-900 mb-5 pb-3 border-b border-slate-100">契約情報</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className={LABEL}>契約日 <span className="text-red-500">*</span></label>
              <input className={FIELD} type="date" value={form.posContractDate} onChange={e => set('posContractDate', e.target.value)} />
              {errors.posContractDate && <p className="text-red-500 text-xs mt-1">{errors.posContractDate}</p>}
            </div>
            <div>
              <label className={LABEL}>契約プラン</label>
              <select className={FIELD} value={form.contractPlan} onChange={e => set('contractPlan', e.target.value)}>
                {PLAN_OPTIONS.map(o => <option key={o}>{o}</option>)}
              </select>
            </div>
            <div>
              <label className={LABEL}>ステータス</label>
              <select className={FIELD} value={form.status} onChange={e => set('status', e.target.value as StoreStatus)}>
                {STATUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div>
              <label className={LABEL}>担当スタッフ</label>
              <select className={FIELD} value={form.assignedStaff} onChange={e => set('assignedStaff', e.target.value)}>
                {STAFF_OPTIONS.map(o => <option key={o}>{o}</option>)}
              </select>
            </div>
          </div>
          <div className="mt-5">
            <label className={LABEL}>備考</label>
            <textarea className={`${FIELD} resize-none`} rows={3} value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="特記事項など自由に入力..." />
          </div>
        </div>

        <div className="flex gap-3">
          <button type="submit" className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm">
            <Save size={16} />
            登録する
          </button>
          <Link href="/stores" className="px-6 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors">
            キャンセル
          </Link>
        </div>
      </form>
    </div>
  )
}
