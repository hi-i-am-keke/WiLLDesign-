// 通常CRMステータス
// 補助金営業フェーズ: doc_prep → gbiz_id → applying → awaiting_payment → installing → subsidy_active
export type StoreStatus =
  | 'onboarding' | 'active' | 'at_risk' | 'churned'
  | 'doc_prep' | 'gbiz_id' | 'applying' | 'awaiting_payment' | 'installing' | 'subsidy_active'
export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'overdue'
export type TaskPriority = 'low' | 'medium' | 'high'

export interface Store {
  id: string
  name: string
  ownerName: string
  ownerNationality: string
  phone: string
  email: string
  address: string
  cuisine: string
  seats: number
  posContractDate: string
  contractPlan: string
  monthlyRevenue: number
  status: StoreStatus
  assignedStaff: string
  notes: string
  createdAt: string
  updatedAt: string
}

export interface Task {
  id: string
  storeId: string
  title: string
  description: string
  dueDate: string
  status: TaskStatus
  priority: TaskPriority
  assignedTo: string
  templateId?: string
  createdAt: string
  completedAt?: string
}

export interface TemplateTask {
  title: string
  description: string
  daysFromStart: number
  priority: TaskPriority
}

export interface TaskTemplate {
  id: string
  name: string
  description: string
  phase?: 'onboarding' | 'active' | 'retention'
  tasks: TemplateTask[]
  createdAt?: string
}

export interface LineCampaign {
  id: string
  storeId: string
  campaignName: string
  couponContent: string
  deliveryCount: number
  couponUsageCount: number
  deliveryDate: string
  targetSegment: string
  notes: string
  createdAt: string
}

export interface MonitoringFolder {
  id: string
  name: string
  emoji: string
  type: 'system' | 'custom'
  filterStatuses?: StoreStatus[]
  storeIds?: string[]
  createdAt: string
}

export interface GoogleReview {
  reviewId: string
  storeId: string
  reviewerName: string
  rating: 1 | 2 | 3 | 4 | 5
  comment: string
  createTime: string
  hasReply: boolean
  replyText?: string
  replyTime?: string
  replyDraft?: string
}
