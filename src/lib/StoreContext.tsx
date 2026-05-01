'use client'
import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react'
import type { Store, Task, TaskTemplate, LineCampaign, TaskStatus, MonitoringFolder, GoogleReview } from './types'
import { initialStores, initialTasks, initialTemplates, initialCampaigns, initialFolders, initialReviews } from './mockData'
import { supabase } from './supabase'

interface StoreContextValue {
  stores: Store[]
  tasks: Task[]
  templates: TaskTemplate[]
  campaigns: LineCampaign[]
  folders: MonitoringFolder[]
  reviews: GoogleReview[]
  ready: boolean
  addStore: (data: Omit<Store, 'id' | 'createdAt' | 'updatedAt'>) => Store
  updateStore: (id: string, data: Partial<Store>) => void
  addTask: (data: Omit<Task, 'id' | 'createdAt'>) => Task
  updateTask: (id: string, data: Partial<Task>) => void
  deleteTask: (id: string) => void
  addCampaign: (data: Omit<LineCampaign, 'id' | 'createdAt'>) => LineCampaign
  applyTemplate: (templateId: string, storeId: string, startDate: string) => void
  importStores: (stores: Omit<Store, 'id' | 'createdAt' | 'updatedAt'>[]) => void
  addFolder: (data: Omit<MonitoringFolder, 'id' | 'createdAt'>) => void
  deleteFolder: (id: string) => void
  updateReview: (reviewId: string, data: Partial<GoogleReview>) => void
  addTemplate: (data: Omit<TaskTemplate, 'id' | 'createdAt'>) => TaskTemplate
  deleteTemplate: (id: string) => void
  overdueTasks: Task[]
  todayTasks: Task[]
}

const StoreContext = createContext<StoreContextValue | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [stores, setStores] = useState<Store[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [templates, setTemplates] = useState<TaskTemplate[]>([])
  const [campaigns, setCampaigns] = useState<LineCampaign[]>([])
  const [folders, setFolders] = useState<MonitoringFolder[]>([])
  const [reviews, setReviews] = useState<GoogleReview[]>([])
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const init = async () => {
      try {
        const [sRes, tRes, cRes, fRes, rRes, tmplRes] = await Promise.all([
          supabase.from('stores').select('*'),
          supabase.from('tasks').select('*'),
          supabase.from('campaigns').select('*'),
          supabase.from('folders').select('*'),
          supabase.from('reviews').select('*'),
          supabase.from('templates').select('*'),
        ])

        const dbStores = (sRes.data ?? []) as Store[]
        const dbFolders = (fRes.data ?? []) as MonitoringFolder[]
        const dbReviews = (rRes.data ?? []) as GoogleReview[]
        const dbTemplates = (tmplRes.data ?? []) as TaskTemplate[]

        // 初回のみ初期データをSupabaseに投入
        if (dbStores.length === 0) {
          await supabase.from('stores').insert(initialStores)
          await Promise.all([
            supabase.from('tasks').insert(initialTasks),
            supabase.from('campaigns').insert(initialCampaigns),
            supabase.from('reviews').insert(initialReviews),
          ])
          setStores(initialStores)
          setTasks(initialTasks)
          setCampaigns(initialCampaigns)
          setReviews(initialReviews)
        } else {
          setStores(dbStores)
          setTasks((tRes.data ?? []) as Task[])
          setCampaigns((cRes.data ?? []) as LineCampaign[])
          setReviews(dbReviews)
        }

        if (dbFolders.length === 0) {
          await supabase.from('folders').insert(initialFolders)
          setFolders(initialFolders)
        } else {
          setFolders(dbFolders)
        }

        if (dbTemplates.length === 0) {
          await supabase.from('templates').insert(initialTemplates)
          setTemplates(initialTemplates)
        } else {
          setTemplates(dbTemplates)
        }
      } catch (err) {
        console.error('Supabase init error:', err)
      } finally {
        setReady(true)
      }
    }
    init()
  }, [])

  const today = new Date().toISOString().split('T')[0]
  const overdueTasks = tasks.filter(t => t.status !== 'completed' && t.dueDate < today)
  const todayTasks = tasks.filter(t => t.status !== 'completed' && t.dueDate === today)

  const addStore = useCallback((data: Omit<Store, 'id' | 'createdAt' | 'updatedAt'>): Store => {
    const store: Store = {
      ...data,
      id: `s${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    setStores(prev => [...prev, store])
    supabase.from('stores').insert(store).then(({ error }) => {
      if (error) console.error('addStore error:', error)
    })
    return store
  }, [])

  const updateStore = useCallback((id: string, data: Partial<Store>) => {
    const updatedAt = new Date().toISOString()
    setStores(prev => prev.map(s => s.id === id ? { ...s, ...data, updatedAt } : s))
    supabase.from('stores').update({ ...data, updatedAt }).eq('id', id).then(({ error }) => {
      if (error) console.error('updateStore error:', error)
    })
  }, [])

  const addTask = useCallback((data: Omit<Task, 'id' | 'createdAt'>): Task => {
    const task: Task = { ...data, id: `t${Date.now()}`, createdAt: new Date().toISOString() }
    setTasks(prev => [...prev, task])
    supabase.from('tasks').insert(task).then(({ error }) => {
      if (error) console.error('addTask error:', error)
    })
    return task
  }, [])

  const updateTask = useCallback((id: string, data: Partial<Task>) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, ...data } : t))
    supabase.from('tasks').update(data).eq('id', id).then(({ error }) => {
      if (error) console.error('updateTask error:', error)
    })
  }, [])

  const deleteTask = useCallback((id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id))
    supabase.from('tasks').delete().eq('id', id).then(({ error }) => {
      if (error) console.error('deleteTask error:', error)
    })
  }, [])

  const addCampaign = useCallback((data: Omit<LineCampaign, 'id' | 'createdAt'>): LineCampaign => {
    const campaign: LineCampaign = { ...data, id: `c${Date.now()}`, createdAt: new Date().toISOString() }
    setCampaigns(prev => [...prev, campaign])
    supabase.from('campaigns').insert(campaign).then(({ error }) => {
      if (error) console.error('addCampaign error:', error)
    })
    return campaign
  }, [])

  const applyTemplate = useCallback((templateId: string, storeId: string, startDate: string) => {
    const template = templates.find(t => t.id === templateId)
    if (!template) return
    const assignedStaff = stores.find(s => s.id === storeId)?.assignedStaff || ''
    const start = new Date(startDate)
    const newTasks: Task[] = template.tasks.map((tt, i) => {
      const due = new Date(start)
      due.setDate(due.getDate() + tt.daysFromStart)
      return {
        id: `t${Date.now()}_${i}`,
        storeId, title: tt.title, description: tt.description,
        dueDate: due.toISOString().split('T')[0],
        status: 'pending' as TaskStatus, priority: tt.priority,
        assignedTo: assignedStaff, templateId, createdAt: new Date().toISOString(),
      }
    })
    setTasks(prev => [...prev, ...newTasks])
    supabase.from('tasks').insert(newTasks).then(({ error }) => {
      if (error) console.error('applyTemplate error:', error)
    })
  }, [templates, stores])

  const importStores = useCallback((newStores: Omit<Store, 'id' | 'createdAt' | 'updatedAt'>[]) => {
    const created = newStores.map(data => ({
      ...data,
      id: `s${Date.now()}_${Math.random().toString(36).slice(2)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }))
    setStores(prev => [...prev, ...created])
    supabase.from('stores').insert(created).then(({ error }) => {
      if (error) console.error('importStores error:', error)
    })
  }, [])

  const addFolder = useCallback((data: Omit<MonitoringFolder, 'id' | 'createdAt'>) => {
    const folder: MonitoringFolder = { ...data, id: `f${Date.now()}`, createdAt: new Date().toISOString() }
    setFolders(prev => [...prev, folder])
    supabase.from('folders').insert(folder).then(({ error }) => {
      if (error) console.error('addFolder error:', error)
    })
  }, [])

  const deleteFolder = useCallback((id: string) => {
    setFolders(prev => prev.filter(f => f.id !== id || f.type === 'system'))
    supabase.from('folders').delete().eq('id', id).then(({ error }) => {
      if (error) console.error('deleteFolder error:', error)
    })
  }, [])

  const updateReview = useCallback((reviewId: string, data: Partial<GoogleReview>) => {
    setReviews(prev => prev.map(r => r.reviewId === reviewId ? { ...r, ...data } : r))
    supabase.from('reviews').update(data).eq('reviewId', reviewId).then(({ error }) => {
      if (error) console.error('updateReview error:', error)
    })
  }, [])

  const addTemplate = useCallback((data: Omit<TaskTemplate, 'id' | 'createdAt'>): TaskTemplate => {
    const template: TaskTemplate = { ...data, id: `tmpl${Date.now()}`, createdAt: new Date().toISOString() }
    setTemplates(prev => [...prev, template])
    supabase.from('templates').insert(template).then(({ error }) => {
      if (error) console.error('addTemplate error:', error)
    })
    return template
  }, [])

  const deleteTemplate = useCallback((id: string) => {
    setTemplates(prev => prev.filter(t => t.id !== id))
    supabase.from('templates').delete().eq('id', id).then(({ error }) => {
      if (error) console.error('deleteTemplate error:', error)
    })
  }, [])

  return (
    <StoreContext.Provider value={{
      stores, tasks, templates, campaigns, folders, reviews, ready,
      addStore, updateStore,
      addTask, updateTask, deleteTask,
      addCampaign, applyTemplate, importStores,
      addFolder, deleteFolder,
      updateReview,
      addTemplate, deleteTemplate,
      overdueTasks, todayTasks,
    }}>
      {children}
    </StoreContext.Provider>
  )
}

export function useAppStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useAppStore must be used within StoreProvider')
  return ctx
}
