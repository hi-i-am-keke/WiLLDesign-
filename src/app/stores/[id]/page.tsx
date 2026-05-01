'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { ArrowLeft, Plus, CheckCircle, Clock, AlertTriangle, Trash2, Save } from 'lucide-react'
import { useAppStore } from '@/lib/StoreContext'
import { STATUS_CONFIG, ALL_STATUS_OPTIONS } from '@/lib/constants'
import type { TaskStatus, TaskPriority, StoreStatus } from '@/lib/types'

const CUISINE_OPTIONS = ['中華料理', '韓国料理', 'ベトナム料理', 'タイ料理', '台湾料理', '日本料理', 'インド料理', 'その他']
const PLAN_OPTIONS = ['ベーシック', 'スタンダード', 'プレミアム', '補助金申請中', '補助金適用']
const STAFF_OPTIONS = ['田中 花子', '山田 太郎', '鈴木 一郎']

const FIELD = 'border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent w-full bg-white'
const LABEL = 'block text-sm font-medium text-slate-700 mb-1.5'

const TASK_STATUS_CFG: Record<TaskStatus, { label: string; color: string; bg: string; icon: React.ReactNode }> = {
  pending:     { label: '未着手',   color: 'text-slate-600',   bg: 'bg-slate-100',   icon: <Clock size={12} /> },
  in_progress: { label: '進行中',   color: 'text-blue-700',    bg: 'bg-blue-50',     icon: <Clock size={12} /> },
  completed:   { label: '完了',     color: 'text-emerald-700', bg: 'bg-emerald-50',  icon: <CheckCircle size={12} /> },
  overdue:     { label: '期限切れ', color: 'text-red-700',     bg: 'bg-red-50',      icon: <AlertTriangle size={12} /> },
}

const PRIORITY_CFG: Record<TaskPriority, { label: string; color: string }> = {
  high:   { label: '高', color: 'text-red-600' },
  medium: { label: '中', color: 'text-amber-600' },
  low:    { label: '低', color: 'text-slate-400' },
}

const TABS = ['基本情報', 'タスク', 'LINE施策', 'ダッシュボード'] as const
type Tab = typeof TABS[number]

export default function StoreDetailPage({ params }: { params: { id: string } }) {
  const { id } = params
  const { stores, tasks, campaigns, templates, addTask, updateTask, deleteTask, applyTemplate, updateStore } = useAppStore()
  const [tab, setTab] = useState<Tab>('基本情報')
  const [saved, setSaved] = useState(false)
  const [showTaskForm, setShowTaskForm] = useState(false)
  const [showTemplateModal, setShowTemplateModal] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState(templates[0]?.id ?? '')
  const [templateStart, setTemplateStart] = useState(new Date().toISOString().split('T')[0])
  const [taskForm, setTaskForm] = useState({ title: '', description: '', dueDate: '', priority: 'medium' as TaskPriority, assignedTo: '' })
  const [editForm, setEditForm] = useState({
    name: '', ownerName: '', ownerNationality: '', phone: '', email: '',
    address: '', cuisine: '中華料理', seats: '', posContractDate: '',
    contractPlan: 'スタンダード', monthlyRevenue: '', status: 'onboarding' as StoreStatus,
    assignedStaff: '田中 花子', notes: '',
  })

  const store = stores.find(s => s.id === id)

  useEffect(() => {
    if (store) {
      setEditForm({
        name: store.name,
        ownerName: store.ownerName,
        ownerNationality: store.ownerNationality,
        phone: store.phone,
        email: store.email,
        address: store.address,
        cuisine: store.cuisine,
        seats: String(store.seats),
        posContractDate: store.posContractDate,
        contractPlan: store.contractPlan,
        monthlyRevenue: String(store.monthlyRevenue),
        status: store.status,
        assignedStaff: store.assignedStaff,
        notes: store.notes,
      })
    }
  }, [store?.id])

  if (!store) return <div className="p-8 text-slate-500">店舗が見つかりません</div>

  const storeTasks = tasks.filter(t => t.storeId === id)
  const storeCampaigns = campaigns.filter(c => c.storeId === id)
  const today = new Date().toISOString().split('T')[0]
  const cfg = STATUS_CONFIG[store.status] ?? STATUS_CONFIG['onboarding']

  const setEdit = (k: string, v: string) => setEditForm(prev => ({ ...prev, [k]: v }))

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    updateStore(id, {
      ...editForm,
      seats: Number(editForm.seats) || 0,
      monthlyRevenue: Number(editForm.monthlyRevenue) || 0,
    })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault()
    if (!taskForm.title || !taskForm.dueDate) return
    addTask({
      storeId: id, title: taskForm.title, description: taskForm.description,
      dueDate: taskForm.dueDate, status: 'pending', priority: taskForm.priority,
      assignedTo: taskForm.assignedTo || store.assignedStaff,
    })
    setTaskForm({ title: '', description: '', dueDate: '', priority: 'medium', assignedTo: '' })
    setShowTaskForm(false)
  }

  const handleApplyTemplate = () => {
    applyTemplate(selectedTemplate, id, templateStart)
    setShowTemplateModal(false)
  }

  const cycleStatus = (taskId: string, current: TaskStatus) => {
    const cycle: Record<TaskStatus, TaskStatus> = {
      pending: 'in_progress', in_progress: 'completed',
      completed: 'pending', overdue: 'in_progress',
    }
    updateTask(taskId, {
      status: cycle[current],
      completedAt: cycle[current] === 'completed' ? new Date().toISOString() : undefined,
    })
  }

  const revenueData = [
    { month: '11月', revenue: store.monthlyRevenue * 0.85 },
    { month: '12月', revenue: store.monthlyRevenue * 1.1 },
    { month: '1月',  revenue: store.monthlyRevenue * 0.75 },
    { month: '2月',  revenue: store.monthlyRevenue * 0.9 },
    { month: '3月',  revenue: store.monthlyRevenue * 0.95 },
    { month: '4月',  revenue: store.monthlyRevenue },
  ]
  const maxRev = Math.max(...revenueData.map(d => d.revenue))

  return (
    <div className="p-8 max-w-7xl mx-auto min-h-full">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Link href="/stores" className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
          <ArrowLeft size={18} className="text-slate-600" />
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-slate-900">{store.name}</h1>
            <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${cfg.bg} ${cfg.color}`}>{cfg.label}</span>
          </div>
          <p className="text-slate-500 text-sm mt-0.5">{store.ownerName}（{store.ownerNationality}） · 担当: {store.assignedStaff}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 mb-6">
        {TABS.map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-5 py-3 text-sm font-medium border-b-2 transition-colors ${
              tab === t ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* ── 基本情報（編集フォーム） ── */}
      {tab === '基本情報' && (
        <form onSubmit={handleSave} className="space-y-6 max-w-3xl">
          {/* 基本情報 */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
            <h2 className="text-base font-bold text-slate-900 mb-5 pb-3 border-b border-slate-100">基本情報</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="md:col-span-2">
                <label className={LABEL}>店舗名 <span className="text-red-500">*</span></label>
                <input required className={FIELD} value={editForm.name} onChange={e => setEdit('name', e.target.value)} placeholder="例: 龍華飯店" />
              </div>
              <div>
                <label className={LABEL}>代表者名 <span className="text-red-500">*</span></label>
                <input required className={FIELD} value={editForm.ownerName} onChange={e => setEdit('ownerName', e.target.value)} placeholder="例: 王 明" />
              </div>
              <div>
                <label className={LABEL}>国籍 <span className="text-red-500">*</span></label>
                <input required className={FIELD} value={editForm.ownerNationality} onChange={e => setEdit('ownerNationality', e.target.value)} placeholder="例: 中国" />
              </div>
              <div>
                <label className={LABEL}>電話番号</label>
                <input className={FIELD} value={editForm.phone} onChange={e => setEdit('phone', e.target.value)} placeholder="例: 03-1234-5678" />
              </div>
              <div>
                <label className={LABEL}>メールアドレス</label>
                <input type="email" className={FIELD} value={editForm.email} onChange={e => setEdit('email', e.target.value)} placeholder="例: owner@restaurant.jp" />
              </div>
              <div className="md:col-span-2">
                <label className={LABEL}>住所</label>
                <input className={FIELD} value={editForm.address} onChange={e => setEdit('address', e.target.value)} placeholder="例: 東京都新宿区歌舞伎町1-2-3" />
              </div>
            </div>
          </div>

          {/* 経営情報 */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
            <h2 className="text-base font-bold text-slate-900 mb-5 pb-3 border-b border-slate-100">経営情報</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className={LABEL}>料理ジャンル</label>
                <select className={FIELD} value={editForm.cuisine} onChange={e => setEdit('cuisine', e.target.value)}>
                  {CUISINE_OPTIONS.map(o => <option key={o}>{o}</option>)}
                </select>
              </div>
              <div>
                <label className={LABEL}>席数</label>
                <input type="number" className={FIELD} value={editForm.seats} onChange={e => setEdit('seats', e.target.value)} placeholder="例: 30" min="0" />
              </div>
              <div>
                <label className={LABEL}>月商（円）</label>
                <input type="number" className={FIELD} value={editForm.monthlyRevenue} onChange={e => setEdit('monthlyRevenue', e.target.value)} placeholder="例: 2000000" min="0" />
              </div>
            </div>
          </div>

          {/* 契約情報 */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
            <h2 className="text-base font-bold text-slate-900 mb-5 pb-3 border-b border-slate-100">契約情報</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className={LABEL}>契約日 <span className="text-red-500">*</span></label>
                <input required type="date" className={FIELD} value={editForm.posContractDate} onChange={e => setEdit('posContractDate', e.target.value)} />
              </div>
              <div>
                <label className={LABEL}>契約プラン</label>
                <select className={FIELD} value={editForm.contractPlan} onChange={e => setEdit('contractPlan', e.target.value)}>
                  {PLAN_OPTIONS.map(o => <option key={o}>{o}</option>)}
                </select>
              </div>
              <div>
                <label className={LABEL}>ステータス</label>
                <select className={FIELD} value={editForm.status} onChange={e => setEdit('status', e.target.value as StoreStatus)}>
                  {ALL_STATUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
              <div>
                <label className={LABEL}>担当スタッフ</label>
                <select className={FIELD} value={editForm.assignedStaff} onChange={e => setEdit('assignedStaff', e.target.value)}>
                  {STAFF_OPTIONS.map(o => <option key={o}>{o}</option>)}
                </select>
              </div>
            </div>
            <div className="mt-5">
              <label className={LABEL}>備考</label>
              <textarea className={`${FIELD} resize-none`} rows={3} value={editForm.notes} onChange={e => setEdit('notes', e.target.value)} placeholder="特記事項など自由に入力..." />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm"
            >
              <Save size={16} />
              保存する
            </button>
            {saved && (
              <span className="flex items-center gap-1.5 text-emerald-600 text-sm font-medium">
                <CheckCircle size={16} />
                保存しました
              </span>
            )}
          </div>
        </form>
      )}

      {/* ── タスク ── */}
      {tab === 'タスク' && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="text-sm text-slate-600">
              {storeTasks.filter(t => t.status === 'completed').length}/{storeTasks.length}件完了
            </div>
            <div className="flex gap-2">
              <button onClick={() => setShowTemplateModal(true)} className="px-3 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm hover:bg-slate-50 transition-colors">
                テンプレートから追加
              </button>
              <button onClick={() => setShowTaskForm(true)} className="flex items-center gap-1.5 px-3 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700 transition-colors">
                <Plus size={14} /> タスクを追加
              </button>
            </div>
          </div>

          {showTaskForm && (
            <form onSubmit={handleAddTask} className="bg-white rounded-xl border border-indigo-200 shadow-sm p-5 mb-4">
              <h4 className="font-bold text-slate-900 mb-4">新しいタスク</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <input required className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="タスク名 *" value={taskForm.title} onChange={e => setTaskForm(p => ({ ...p, title: e.target.value }))} />
                </div>
                <div className="md:col-span-2">
                  <input className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="説明（任意）" value={taskForm.description} onChange={e => setTaskForm(p => ({ ...p, description: e.target.value }))} />
                </div>
                <div>
                  <input required type="date" className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" value={taskForm.dueDate} onChange={e => setTaskForm(p => ({ ...p, dueDate: e.target.value }))} />
                </div>
                <div>
                  <select className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" value={taskForm.priority} onChange={e => setTaskForm(p => ({ ...p, priority: e.target.value as TaskPriority }))}>
                    <option value="high">優先度: 高</option>
                    <option value="medium">優先度: 中</option>
                    <option value="low">優先度: 低</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-2 mt-4">
                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700">追加</button>
                <button type="button" onClick={() => setShowTaskForm(false)} className="px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-lg text-sm hover:bg-slate-50">キャンセル</button>
              </div>
            </form>
          )}

          {showTemplateModal && (
            <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
              <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md mx-4">
                <h4 className="font-bold text-slate-900 mb-4">テンプレートを適用</h4>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-slate-600 mb-1.5">テンプレートを選択</label>
                    <select className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm" value={selectedTemplate} onChange={e => setSelectedTemplate(e.target.value)}>
                      {templates.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                    {templates.find(t => t.id === selectedTemplate) && (
                      <p className="text-xs text-slate-400 mt-1.5">{templates.find(t => t.id === selectedTemplate)?.description}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm text-slate-600 mb-1.5">開始日</label>
                    <input type="date" className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm" value={templateStart} onChange={e => setTemplateStart(e.target.value)} />
                  </div>
                  {templates.find(t => t.id === selectedTemplate) && (
                    <div>
                      <p className="text-xs font-medium text-slate-600 mb-2">作成されるタスク（{templates.find(t => t.id === selectedTemplate)?.tasks.length}件）</p>
                      <div className="space-y-1 max-h-40 overflow-y-auto">
                        {templates.find(t => t.id === selectedTemplate)?.tasks.map((tt, i) => (
                          <div key={i} className="flex items-center gap-2 text-xs text-slate-600 bg-slate-50 rounded px-2.5 py-1.5">
                            <span className="font-medium">{tt.daysFromStart}日後</span>
                            <span>{tt.title}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex gap-2 mt-5">
                  <button onClick={handleApplyTemplate} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700">適用する</button>
                  <button onClick={() => setShowTemplateModal(false)} className="px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-lg text-sm hover:bg-slate-50">キャンセル</button>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-2">
            {storeTasks.length === 0 && (
              <div className="text-center py-12 text-slate-400 bg-white rounded-xl border border-slate-100">
                タスクがまだ登録されていません
              </div>
            )}
            {storeTasks.sort((a, b) => a.dueDate.localeCompare(b.dueDate)).map(task => {
              const isOverdue = task.status !== 'completed' && task.dueDate < today
              const isToday   = task.status !== 'completed' && task.dueDate === today
              const tstatus   = isOverdue ? 'overdue' : task.status
              const tcfg      = TASK_STATUS_CFG[tstatus]
              const pcfg      = PRIORITY_CFG[task.priority]
              return (
                <div key={task.id} className={`bg-white rounded-xl border shadow-sm p-4 flex items-start gap-4 ${isOverdue ? 'border-red-200' : 'border-slate-100'}`}>
                  <button onClick={() => cycleStatus(task.id, tstatus)} className={`mt-0.5 flex-shrink-0 flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${tcfg.bg} ${tcfg.color}`}>
                    {tcfg.icon} {tcfg.label}
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className={`text-sm font-medium ${task.status === 'completed' ? 'line-through text-slate-400' : 'text-slate-900'}`}>{task.title}</p>
                      <span className={`text-xs font-bold shrink-0 ${pcfg.color}`}>優先度: {pcfg.label}</span>
                    </div>
                    {task.description && <p className="text-xs text-slate-400 mt-0.5">{task.description}</p>}
                    <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-400">
                      <span className={isOverdue ? 'text-red-500 font-medium' : isToday ? 'text-amber-500 font-medium' : ''}>
                        期限: {task.dueDate}{isToday && ' （本日）'}{isOverdue && ' （期限切れ）'}
                      </span>
                      <span>{task.assignedTo}</span>
                    </div>
                  </div>
                  <button onClick={() => deleteTask(task.id)} className="p-1.5 text-slate-300 hover:text-red-500 transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* ── LINE施策 ── */}
      {tab === 'LINE施策' && (
        <div>
          {storeCampaigns.length === 0 ? (
            <div className="text-center py-12 text-slate-400 bg-white rounded-xl border border-slate-100">
              LINE施策がまだ登録されていません
            </div>
          ) : (
            <div className="space-y-3">
              {storeCampaigns.map(c => {
                const rate = c.deliveryCount > 0 ? ((c.couponUsageCount / c.deliveryCount) * 100).toFixed(1) : '0.0'
                return (
                  <div key={c.id} className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
                    <div className="flex items-start justify-between mb-3">
                      <h4 className="font-bold text-slate-900">{c.campaignName}</h4>
                      <span className="text-xs text-slate-400">{c.deliveryDate}</span>
                    </div>
                    <div className="grid grid-cols-3 gap-4 mb-3">
                      <div className="text-center bg-slate-50 rounded-lg p-3">
                        <div className="text-xl font-bold text-slate-900">{c.deliveryCount.toLocaleString()}</div>
                        <div className="text-xs text-slate-500 mt-0.5">配信数</div>
                      </div>
                      <div className="text-center bg-slate-50 rounded-lg p-3">
                        <div className="text-xl font-bold text-indigo-600">{c.couponUsageCount.toLocaleString()}</div>
                        <div className="text-xs text-slate-500 mt-0.5">クーポン利用数</div>
                      </div>
                      <div className="text-center bg-slate-50 rounded-lg p-3">
                        <div className="text-xl font-bold text-emerald-600">{rate}%</div>
                        <div className="text-xs text-slate-500 mt-0.5">利用率</div>
                      </div>
                    </div>
                    {c.couponContent && <p className="text-sm text-slate-600"><span className="font-medium">クーポン内容:</span> {c.couponContent}</p>}
                    {c.notes && <p className="text-xs text-slate-400 mt-1.5">{c.notes}</p>}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* ── ダッシュボード ── */}
      {tab === 'ダッシュボード' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-6">
            <h3 className="font-bold text-slate-900 mb-5">月商推移（参考）</h3>
            <div className="flex items-end gap-3 h-40">
              {revenueData.map((d, i) => {
                const h = Math.round((d.revenue / maxRev) * 100)
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1">
                    <div className="text-xs text-slate-500 font-medium">¥{(d.revenue / 10000).toFixed(0)}万</div>
                    <div className="w-full flex items-end justify-center" style={{ height: '100px' }}>
                      <div className="w-full bg-indigo-500 rounded-t-md transition-all" style={{ height: `${h}%`, minHeight: '4px' }} />
                    </div>
                    <div className="text-xs text-slate-400">{d.month}</div>
                  </div>
                )
              })}
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: '総タスク数', value: storeTasks.length, color: 'text-slate-900' },
              { label: '完了タスク', value: storeTasks.filter(t => t.status === 'completed').length, color: 'text-emerald-600' },
              { label: 'LINE施策数', value: storeCampaigns.length, color: 'text-indigo-600' },
              {
                label: '平均クーポン利用率',
                value: storeCampaigns.length > 0
                  ? `${((storeCampaigns.reduce((a, c) => a + c.couponUsageCount, 0) / storeCampaigns.reduce((a, c) => a + c.deliveryCount, 0)) * 100).toFixed(1)}%`
                  : '—',
                color: 'text-amber-600',
              },
            ].map(({ label, value, color }) => (
              <div key={label} className="bg-white rounded-xl border border-slate-100 shadow-sm p-4 text-center">
                <div className={`text-2xl font-bold ${color}`}>{value}</div>
                <div className="text-xs text-slate-500 mt-1">{label}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
