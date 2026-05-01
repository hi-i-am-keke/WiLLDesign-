'use client'
import { useState } from 'react'
import Link from 'next/link'
import { AlertTriangle, CheckCircle, Clock, ChevronRight, Plus, LayoutTemplate, X, Trash2 } from 'lucide-react'
import { useAppStore } from '@/lib/StoreContext'
import type { TaskStatus, TaskPriority, TemplateTask } from '@/lib/types'

type FilterStatus = 'all' | TaskStatus | 'today'
type FilterPriority = 'all' | TaskPriority

const TASK_STATUS_CFG: Record<string, { label: string; color: string; bg: string }> = {
  pending:     { label: '未着手',   color: 'text-slate-600',   bg: 'bg-slate-100'  },
  in_progress: { label: '進行中',   color: 'text-blue-700',    bg: 'bg-blue-50'    },
  completed:   { label: '完了',     color: 'text-emerald-700', bg: 'bg-emerald-50' },
  overdue:     { label: '期限切れ', color: 'text-red-700',     bg: 'bg-red-50'     },
}

const PRIORITY_CFG: Record<TaskPriority, { label: string; color: string }> = {
  high:   { label: '高', color: 'text-red-500' },
  medium: { label: '中', color: 'text-amber-500' },
  low:    { label: '低', color: 'text-slate-400' },
}

const STAFF_OPTIONS = ['田中 花子', '山田 太郎', '鈴木 一郎']

export default function TasksPage() {
  const { stores, tasks, templates, updateTask, addTask, applyTemplate, addTemplate, deleteTemplate } = useAppStore()
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('all')
  const [priorityFilter, setPriorityFilter] = useState<FilterPriority>('all')
  const [storeFilter, setStoreFilter] = useState('all')

  // タスク追加フォーム
  const [showTaskForm, setShowTaskForm] = useState(false)
  const [taskForm, setTaskForm] = useState({
    storeId: '', title: '', description: '', dueDate: '',
    priority: 'medium' as TaskPriority, assignedTo: '',
  })

  // テンプレートモーダル
  const [showTemplateModal, setShowTemplateModal] = useState(false)
  const [templateTab, setTemplateTab] = useState<'apply' | 'create' | 'manage'>('apply')
  const [selectedTemplate, setSelectedTemplate] = useState(templates[0]?.id ?? '')
  const [templateStore, setTemplateStore] = useState('')
  const [templateStart, setTemplateStart] = useState(new Date().toISOString().split('T')[0])

  // テンプレート作成フォーム
  const [newTmplName, setNewTmplName] = useState('')
  const [newTmplDesc, setNewTmplDesc] = useState('')
  const [newTmplTasks, setNewTmplTasks] = useState<TemplateTask[]>([
    { title: '', description: '', daysFromStart: 0, priority: 'medium' },
  ])

  const today = new Date().toISOString().split('T')[0]

  const enriched = tasks.map(t => ({
    ...t,
    effectiveStatus: (t.status !== 'completed' && t.dueDate < today ? 'overdue' : t.status) as TaskStatus,
    storeName: stores.find(s => s.id === t.storeId)?.name ?? '—',
  }))

  const filtered = enriched.filter(t => {
    if (storeFilter !== 'all' && t.storeId !== storeFilter) return false
    if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false
    if (statusFilter === 'today')   return t.effectiveStatus !== 'completed' && t.dueDate === today
    if (statusFilter === 'overdue') return t.effectiveStatus === 'overdue'
    if (statusFilter !== 'all')     return t.effectiveStatus === statusFilter
    return true
  }).sort((a, b) => a.dueDate.localeCompare(b.dueDate))

  const counts = {
    all:         enriched.length,
    today:       enriched.filter(t => t.effectiveStatus !== 'completed' && t.dueDate === today).length,
    overdue:     enriched.filter(t => t.effectiveStatus === 'overdue').length,
    pending:     enriched.filter(t => t.effectiveStatus === 'pending').length,
    in_progress: enriched.filter(t => t.effectiveStatus === 'in_progress').length,
    completed:   enriched.filter(t => t.effectiveStatus === 'completed').length,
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

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault()
    if (!taskForm.storeId || !taskForm.title || !taskForm.dueDate) return
    const store = stores.find(s => s.id === taskForm.storeId)
    addTask({
      storeId: taskForm.storeId,
      title: taskForm.title,
      description: taskForm.description,
      dueDate: taskForm.dueDate,
      status: 'pending',
      priority: taskForm.priority,
      assignedTo: taskForm.assignedTo || store?.assignedStaff || '',
    })
    setTaskForm({ storeId: '', title: '', description: '', dueDate: '', priority: 'medium', assignedTo: '' })
    setShowTaskForm(false)
  }

  const handleApplyTemplate = () => {
    if (!templateStore) return
    applyTemplate(selectedTemplate, templateStore, templateStart)
    setShowTemplateModal(false)
    setTemplateStore('')
  }

  const handleCreateTemplate = () => {
    if (!newTmplName.trim()) return
    const validTasks = newTmplTasks.filter(t => t.title.trim())
    if (validTasks.length === 0) return
    addTemplate({ name: newTmplName.trim(), description: newTmplDesc.trim(), tasks: validTasks })
    setNewTmplName('')
    setNewTmplDesc('')
    setNewTmplTasks([{ title: '', description: '', daysFromStart: 0, priority: 'medium' }])
    setTemplateTab('manage')
  }

  const addTmplTaskRow = () => {
    setNewTmplTasks(prev => [...prev, { title: '', description: '', daysFromStart: 0, priority: 'medium' }])
  }

  const updateTmplTask = (i: number, field: keyof TemplateTask, value: string | number) => {
    setNewTmplTasks(prev => prev.map((t, idx) => idx === i ? { ...t, [field]: value } : t))
  }

  const removeTmplTask = (i: number) => {
    setNewTmplTasks(prev => prev.filter((_, idx) => idx !== i))
  }

  const selectedTmpl = templates.find(t => t.id === selectedTemplate)

  const filterButtons: { key: FilterStatus; label: string; count: number; alert?: boolean }[] = [
    { key: 'all',         label: 'すべて',   count: counts.all },
    { key: 'today',       label: '本日期限', count: counts.today,       alert: counts.today > 0 },
    { key: 'overdue',     label: '期限切れ', count: counts.overdue,     alert: counts.overdue > 0 },
    { key: 'in_progress', label: '進行中',   count: counts.in_progress },
    { key: 'pending',     label: '未着手',   count: counts.pending },
    { key: 'completed',   label: '完了',     count: counts.completed },
  ]

  const FIELD = 'border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full bg-white'

  return (
    <div className="p-8 max-w-7xl mx-auto min-h-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">タスク管理</h1>
          <p className="text-slate-500 text-sm mt-1">全店舗のタスクを一覧で確認・管理できます</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => { setShowTemplateModal(true); setShowTaskForm(false) }}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm hover:bg-slate-50 transition-colors"
          >
            <LayoutTemplate size={15} />
            テンプレートから追加
          </button>
          <button
            onClick={() => { setShowTaskForm(v => !v); setShowTemplateModal(false) }}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700 transition-colors"
          >
            <Plus size={15} />
            タスクを追加
          </button>
        </div>
      </div>

      {/* ── タスク追加フォーム（インライン） ── */}
      {showTaskForm && (
        <div className="bg-white rounded-xl border border-indigo-200 shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-900">新しいタスクを追加</h3>
            <button onClick={() => setShowTaskForm(false)} className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg">
              <X size={16} />
            </button>
          </div>
          <form onSubmit={handleAddTask}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1.5">対象店舗 <span className="text-red-500">*</span></label>
                <select required className={FIELD} value={taskForm.storeId} onChange={e => setTaskForm(p => ({ ...p, storeId: e.target.value }))}>
                  <option value="">店舗を選択してください</option>
                  {stores.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1.5">タスク名 <span className="text-red-500">*</span></label>
                <input required className={FIELD} placeholder="例: GBP初期設定、LINE公式アカウント開設..." value={taskForm.title} onChange={e => setTaskForm(p => ({ ...p, title: e.target.value }))} />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1.5">説明・メモ</label>
                <input className={FIELD} placeholder="補足情報など（任意）" value={taskForm.description} onChange={e => setTaskForm(p => ({ ...p, description: e.target.value }))} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">期限 <span className="text-red-500">*</span></label>
                <input required type="date" className={FIELD} value={taskForm.dueDate} onChange={e => setTaskForm(p => ({ ...p, dueDate: e.target.value }))} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">優先度</label>
                <select className={FIELD} value={taskForm.priority} onChange={e => setTaskForm(p => ({ ...p, priority: e.target.value as TaskPriority }))}>
                  <option value="high">高</option>
                  <option value="medium">中</option>
                  <option value="low">低</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1.5">担当者</label>
                <select className={FIELD} value={taskForm.assignedTo} onChange={e => setTaskForm(p => ({ ...p, assignedTo: e.target.value }))}>
                  <option value="">店舗担当者に割り当て</option>
                  {STAFF_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div className="flex gap-3">
              <button type="submit" className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors">
                追加する
              </button>
              <button type="button" onClick={() => setShowTaskForm(false)} className="px-5 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-lg text-sm hover:bg-slate-50 transition-colors">
                キャンセル
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Alert bar */}
      {(counts.overdue > 0 || counts.today > 0) && (
        <div className="mb-5 flex gap-3 flex-wrap">
          {counts.overdue > 0 && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 px-4 py-2.5 rounded-lg text-sm">
              <AlertTriangle size={14} />
              <span className="font-medium">期限切れのタスクが{counts.overdue}件あります</span>
            </div>
          )}
          {counts.today > 0 && (
            <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-700 px-4 py-2.5 rounded-lg text-sm">
              <Clock size={14} />
              <span className="font-medium">本日期限のタスクが{counts.today}件あります</span>
            </div>
          )}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-4">
        {filterButtons.map(f => (
          <button
            key={f.key}
            onClick={() => setStatusFilter(f.key)}
            className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
              statusFilter === f.key
                ? 'bg-indigo-600 text-white'
                : f.alert
                  ? 'bg-red-50 text-red-700 border border-red-200'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {f.alert && <AlertTriangle size={12} />}
            {f.label}
            <span className="text-xs opacity-70">({f.count})</span>
          </button>
        ))}
      </div>

      {/* Sub-filters */}
      <div className="flex gap-3 mb-5">
        <select
          className="border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-600 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          value={storeFilter}
          onChange={e => setStoreFilter(e.target.value)}
        >
          <option value="all">すべての店舗</option>
          {stores.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <select
          className="border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-600 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          value={priorityFilter}
          onChange={e => setPriorityFilter(e.target.value as FilterPriority)}
        >
          <option value="all">すべての優先度</option>
          <option value="high">優先度: 高</option>
          <option value="medium">優先度: 中</option>
          <option value="low">優先度: 低</option>
        </select>
      </div>

      {/* Task List */}
      <div className="space-y-2">
        {filtered.length === 0 && (
          <div className="text-center py-12 text-slate-400 bg-white rounded-xl border border-slate-100">
            該当するタスクがありません
          </div>
        )}
        {filtered.map(task => {
          const tcfg = TASK_STATUS_CFG[task.effectiveStatus]
          const pcfg = PRIORITY_CFG[task.priority]
          const isToday   = task.effectiveStatus !== 'completed' && task.dueDate === today
          const isOverdue = task.effectiveStatus === 'overdue'
          return (
            <div key={task.id} className={`bg-white rounded-xl border shadow-sm p-4 flex items-start gap-4 ${isOverdue ? 'border-red-200' : isToday ? 'border-amber-200' : 'border-slate-100'}`}>
              <button onClick={() => cycleStatus(task.id, task.effectiveStatus)} className={`mt-0.5 flex-shrink-0 flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${tcfg.bg} ${tcfg.color}`}>
                {task.effectiveStatus === 'completed' ? <CheckCircle size={12} /> : task.effectiveStatus === 'overdue' ? <AlertTriangle size={12} /> : <Clock size={12} />}
                {tcfg.label}
              </button>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className={`text-sm font-medium ${task.effectiveStatus === 'completed' ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                    {task.title}
                  </p>
                  <span className={`text-xs font-bold shrink-0 ${pcfg.color}`}>{pcfg.label}</span>
                </div>
                {task.description && <p className="text-xs text-slate-400 mt-0.5">{task.description}</p>}
                <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-400 flex-wrap">
                  <span className={isOverdue ? 'text-red-500 font-medium' : isToday ? 'text-amber-500 font-medium' : ''}>
                    期限: {task.dueDate}{isToday ? ' （本日）' : isOverdue ? ' （期限切れ）' : ''}
                  </span>
                  <span>{task.assignedTo}</span>
                </div>
              </div>
              <Link href={`/stores/${task.storeId}`} className="flex items-center gap-1 text-xs text-indigo-500 hover:text-indigo-700 shrink-0 mt-0.5">
                {task.storeName} <ChevronRight size={12} />
              </Link>
            </div>
          )
        })}
      </div>

      {/* ── テンプレートモーダル ── */}
      {showTemplateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowTemplateModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-xl mx-4 flex flex-col max-h-[90vh]">
            {/* Modal header */}
            <div className="flex items-center justify-between px-6 pt-6 pb-4 shrink-0">
              <h3 className="text-lg font-bold text-slate-900">テンプレート管理</h3>
              <button onClick={() => setShowTemplateModal(false)} className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg">
                <X size={18} />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-slate-200 px-6 shrink-0">
              {([
                { key: 'apply',  label: '一括追加' },
                { key: 'create', label: '新規作成' },
                { key: 'manage', label: '管理・削除' },
              ] as const).map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setTemplateTab(tab.key)}
                  className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                    templateTab === tab.key
                      ? 'border-indigo-600 text-indigo-600'
                      : 'border-transparent text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="overflow-y-auto flex-1 px-6 py-5">

              {/* ── TAB: 一括追加 ── */}
              {templateTab === 'apply' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">テンプレートを選択</label>
                    <select className={FIELD} value={selectedTemplate} onChange={e => setSelectedTemplate(e.target.value)}>
                      {templates.length === 0 && <option value="">テンプレートがありません</option>}
                      {templates.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                    {selectedTmpl && <p className="text-xs text-slate-400 mt-1.5">{selectedTmpl.description}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">対象店舗 <span className="text-red-500">*</span></label>
                    <select className={FIELD} value={templateStore} onChange={e => setTemplateStore(e.target.value)}>
                      <option value="">店舗を選択してください</option>
                      {stores.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">開始日（タスク期限の基準日）</label>
                    <input type="date" className={FIELD} value={templateStart} onChange={e => setTemplateStart(e.target.value)} />
                  </div>
                  {selectedTmpl && selectedTmpl.tasks.length > 0 && (
                    <div>
                      <p className="text-sm font-medium text-slate-700 mb-2">
                        作成されるタスク <span className="text-indigo-600 font-bold">{selectedTmpl.tasks.length}件</span>
                      </p>
                      <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                        {selectedTmpl.tasks.map((tt, i) => {
                          const due = new Date(templateStart)
                          due.setDate(due.getDate() + tt.daysFromStart)
                          return (
                            <div key={i} className="flex items-center gap-3 bg-slate-50 rounded-lg px-3 py-2 text-sm">
                              <span className="text-xs text-slate-400 shrink-0 w-20">
                                {due.toLocaleDateString('ja-JP', { month: 'numeric', day: 'numeric' })}まで
                              </span>
                              <span className="text-slate-700 flex-1">{tt.title}</span>
                              <span className={`text-xs font-medium shrink-0 ${tt.priority === 'high' ? 'text-red-500' : tt.priority === 'medium' ? 'text-amber-500' : 'text-slate-400'}`}>
                                {tt.priority === 'high' ? '高' : tt.priority === 'medium' ? '中' : '低'}
                              </span>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}
                  <div className="flex gap-3 pt-1">
                    <button
                      onClick={handleApplyTemplate}
                      disabled={!templateStore || !selectedTemplate}
                      className="flex-1 px-4 py-2.5 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                      {selectedTmpl?.tasks.length ?? 0}件のタスクを一括追加
                    </button>
                    <button onClick={() => setShowTemplateModal(false)} className="px-4 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-lg text-sm hover:bg-slate-50 transition-colors">
                      閉じる
                    </button>
                  </div>
                </div>
              )}

              {/* ── TAB: 新規作成 ── */}
              {templateTab === 'create' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">テンプレート名 <span className="text-red-500">*</span></label>
                    <input className={FIELD} placeholder="例: 新規導入オンボーディング" value={newTmplName} onChange={e => setNewTmplName(e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">説明（任意）</label>
                    <input className={FIELD} placeholder="このテンプレートの用途や概要" value={newTmplDesc} onChange={e => setNewTmplDesc(e.target.value)} />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-sm font-medium text-slate-700">タスク一覧 <span className="text-red-500">*</span></label>
                      <button
                        onClick={addTmplTaskRow}
                        className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800 font-medium"
                      >
                        <Plus size={13} /> タスクを追加
                      </button>
                    </div>
                    <div className="space-y-2">
                      {newTmplTasks.map((tt, i) => (
                        <div key={i} className="bg-slate-50 rounded-lg p-3 space-y-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-slate-400 font-medium w-5 shrink-0">{i + 1}</span>
                            <input
                              className="flex-1 border border-slate-200 rounded-md px-2.5 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                              placeholder="タスク名"
                              value={tt.title}
                              onChange={e => updateTmplTask(i, 'title', e.target.value)}
                            />
                            <button onClick={() => removeTmplTask(i)} className="p-1 text-slate-300 hover:text-red-400 shrink-0">
                              <Trash2 size={14} />
                            </button>
                          </div>
                          <div className="flex gap-2 pl-7">
                            <div className="flex items-center gap-1.5 flex-1">
                              <span className="text-xs text-slate-500 shrink-0">開始から</span>
                              <input
                                type="number"
                                min={0}
                                className="w-16 border border-slate-200 rounded-md px-2 py-1 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                value={tt.daysFromStart}
                                onChange={e => updateTmplTask(i, 'daysFromStart', Number(e.target.value))}
                              />
                              <span className="text-xs text-slate-500 shrink-0">日後</span>
                            </div>
                            <select
                              className="border border-slate-200 rounded-md px-2 py-1 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                              value={tt.priority}
                              onChange={e => updateTmplTask(i, 'priority', e.target.value)}
                            >
                              <option value="high">優先度: 高</option>
                              <option value="medium">優先度: 中</option>
                              <option value="low">優先度: 低</option>
                            </select>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-3 pt-1">
                    <button
                      onClick={handleCreateTemplate}
                      disabled={!newTmplName.trim() || newTmplTasks.every(t => !t.title.trim())}
                      className="flex-1 px-4 py-2.5 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                      テンプレートを作成
                    </button>
                    <button onClick={() => setShowTemplateModal(false)} className="px-4 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-lg text-sm hover:bg-slate-50 transition-colors">
                      閉じる
                    </button>
                  </div>
                </div>
              )}

              {/* ── TAB: 管理・削除 ── */}
              {templateTab === 'manage' && (
                <div className="space-y-2">
                  {templates.length === 0 && (
                    <p className="text-sm text-slate-400 text-center py-8">テンプレートがありません</p>
                  )}
                  {templates.map(tmpl => (
                    <div key={tmpl.id} className="flex items-start gap-3 bg-slate-50 rounded-lg px-4 py-3">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-900">{tmpl.name}</p>
                        {tmpl.description && <p className="text-xs text-slate-400 mt-0.5">{tmpl.description}</p>}
                        <p className="text-xs text-slate-400 mt-0.5">{tmpl.tasks.length}タスク</p>
                      </div>
                      <button
                        onClick={() => deleteTemplate(tmpl.id)}
                        className="p-1.5 text-slate-300 hover:text-red-500 transition-colors shrink-0"
                        title="削除"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

            </div>
          </div>
        </div>
      )}
    </div>
  )
}
