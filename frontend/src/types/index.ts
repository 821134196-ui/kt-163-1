export interface Project {
  _id: string;
  title: string;
  type: 'series' | 'movie' | 'short' | 'commercial' | 'mv' | 'other';
  episodes: number;
  synopsis?: string;
  stage: 'preparation' | 'shooting' | 'post_production' | 'completed';
  startDate?: string;
  endDate?: string;
  budget?: {
    total: number;
    used: number;
    categories: Array<{
      name: string;
      allocated: number;
      spent: number;
    }>;
  };
  crew: Member[];
  cast: Member[];
  locations: Array<{
    name: string;
    address: string;
    contact: string;
  }>;
  status: 'active' | 'paused' | 'archived';
  createdAt: string;
  updatedAt: string;
}

export interface Member {
  name: string;
  role: string;
  contact?: string;
  dailyRate?: number;
  userId?: string;
}

export interface CallSheet {
  _id: string;
  projectId: string;
  dayNumber: number;
  shootDate: string;
  title: string;
  shootingDay: string;
  location?: {
    name: string;
    address: string;
    latitude?: number;
    longitude?: number;
    parkingInfo?: string;
  };
  unitBaseCall: string;
  mealBreak: string;
  weather?: {
    condition: string;
    temperatureHigh?: number;
    temperatureLow?: number;
    notes?: string;
  };
  callTimes: Array<{
    role: string;
    name?: string;
    callTime: string;
    notes?: string;
  }>;
  scenes: Array<{
    sceneId: string | Scene;
    sceneNumber: string;
    description: string;
    estimatedDuration: number;
    shootOrder: number;
    status: 'scheduled' | 'in_progress' | 'completed' | 'skipped' | 'delayed';
  }>;
  equipment: Array<{ name: string; quantity: number; notes?: string }>;
  props: Array<{ name: string; quantity: number; responsible?: string }>;
  specialNotes?: string;
  status: 'draft' | 'published' | 'in_progress' | 'completed' | 'cancelled';
  publishedAt?: string;
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Scene {
  _id: string;
  projectId: string;
  sceneNumber: string;
  episodeNumber: number;
  title?: string;
  summary?: string;
  pageCount: number;
  scriptContent?: string;
  locationType: 'interior' | 'exterior' | 'both';
  timeOfDay: 'day' | 'night' | 'dawn' | 'dusk' | 'any';
  location?: {
    name: string;
    address: string;
    bookedFrom?: string;
    bookedTo?: string;
    contactPerson?: string;
    contactPhone?: string;
    notes?: string;
  };
  characters: Array<{
    name: string;
    role: string;
    actor?: string;
    wardrobe?: string;
    makeup?: string;
  }>;
  shots: Shot[];
  requirements: Requirement[];
  estDuration: number;
  shootDay?: number;
  status: 'not_started' | 'scheduled' | 'in_progress' | 'partially_shot' | 'completed' | 'on_hold' | 'cancelled';
  priority: 'high' | 'medium' | 'low';
  completedTakes: number;
  totalSetupTakes: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Shot {
  shotNumber: string;
  size: string;
  angle: string;
  movement: string;
  description?: string;
  dialogue?: string;
  duration?: string;
  notes?: string;
}

export interface Requirement {
  category: 'prop' | 'wardrobe' | 'makeup' | 'special_effect' | 'stunt' | 'vehicle' | 'animal' | 'other';
  item: string;
  quantity: number;
  responsible?: string;
  notes?: string;
  status: 'pending' | 'prepared' | 'ready' | 'missing';
}

export interface ShootLog {
  _id: string;
  callSheetId: string;
  sceneId: string | Scene;
  projectId: string;
  shotNumber?: string;
  setupNumber?: number;
  takes: Take[];
  bestTake?: number;
  actualStart?: string;
  actualEnd?: string;
  duration?: number;
  progress: 'not_started' | 'setting_up' | 'shooting' | 'reviewing' | 'completed' | 'delayed' | 'paused';
  delayReason?: string;
  delayDuration?: number;
  continuityNotes?: string;
  weather?: string;
  createdBy?: string;
  approvedBy?: string;
  approvedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Take {
  takeNumber: number;
  shotNumber?: string;
  startTime?: string;
  endTime?: string;
  duration?: number;
  directorOpinion: 'ok' | 'ng' | 'hold' | 'print';
  scriptSupervisorOpinion: 'ok' | 'ng' | 'hold' | 'print';
  soundOpinion: 'ok' | 'ng' | 'hold' | 'print';
  cameraRoll?: string;
  soundRoll?: string;
  lenses?: string;
  aperture?: string;
  fps?: number;
  filter?: string;
  notes?: string;
  issues: string[];
  selected: boolean;
}

export interface Footage {
  _id: string;
  shootLogId?: string;
  sceneId: string;
  projectId: string;
  fileName: string;
  fileType: 'video' | 'audio' | 'image' | 'document' | 'other';
  storageUrl?: string;
  thumbnailUrl?: string;
  resolution?: string;
  codec?: string;
  duration?: number;
  fileSize?: number;
  takeNumber?: number;
  shotNumber?: string;
  cameraRoll?: string;
  soundRoll?: string;
  tags: string[];
  clipTags: Array<{
    takeNumber: number;
    shotNumber: string;
    label: string;
    color?: string;
    inPoint?: string;
    outPoint?: string;
    notes?: string;
  }>;
  description?: string;
  version: number;
  versionLabel?: string;
  isRoughCut: boolean;
  status: 'uploading' | 'processing' | 'ready' | 'reviewing' | 'approved' | 'rejected' | 'archived';
  reviewNotes: Array<{
    reviewer: string;
    role: string;
    comment: string;
    timestamp?: string;
    rating?: number;
    createdAt: string;
  }>;
  uploadedBy?: string;
  uploadedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface Expense {
  _id: string;
  projectId: string;
  category: 'crew_labor' | 'cast_labor' | 'location' | 'equipment' | 'wardrobe' | 'makeup' | 'props' | 'catering' | 'transportation' | 'accommodation' | 'post_production' | 'other';
  type?: 'daily_wage' | 'rental' | 'purchase' | 'reimbursement' | 'other';
  title: string;
  description?: string;
  amount: number;
  currency: string;
  date: string;
  callSheetId?: string;
  recipient?: {
    name: string;
    role?: string;
    contact?: string;
  };
  quantity: number;
  unitPrice?: number;
  unit?: string;
  submittedBy?: string;
  status: 'pending_approval' | 'approved' | 'paid' | 'rejected' | 'draft';
  approvedBy?: string;
  approvedAt?: string;
  paidAt?: string;
  paymentMethod?: 'cash' | 'bank_transfer' | 'wechat' | 'alipay' | 'card' | 'other';
  receiptUrl?: string;
  budgetCategory?: string;
  notes?: string;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  _id: string;
  projectId?: string;
  callSheetId?: string;
  type: 'callsheet_published' | 'callsheet_updated' | 'callsheet_cancelled' | 'scene_status_changed' | 'shoot_delay' | 'expense_submitted' | 'expense_approved' | 'expense_rejected' | 'footage_uploaded' | 'footage_reviewed' | 'tomorrow_preview' | 'custom';
  title: string;
  content?: string;
  recipients: Array<{
    name: string;
    role?: string;
    read: boolean;
    readAt?: string;
  }>;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  scheduledAt?: string;
  sentAt?: string;
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
}
