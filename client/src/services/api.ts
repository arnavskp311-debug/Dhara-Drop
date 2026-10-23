import { Spring, Report, FieldVisit, RestorationAction, DashboardMetrics, AuditLog } from '../types';

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('dhara_token');
  return {
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
}

export const api = {
  // Springs
  async getSprings(params: Record<string, string> = {}): Promise<{ springs: Spring[] }> {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`/api/springs?${query}`, { headers: getAuthHeaders() });
    if (!res.ok) throw new Error('Failed to fetch springs');
    return res.json();
  },

  async getSpringById(id: string): Promise<{
    spring: Spring;
    reports: Report[];
    fieldVisits: FieldVisit[];
    restorationActions: RestorationAction[];
  }> {
    const res = await fetch(`/api/springs/${id}`, { headers: getAuthHeaders() });
    if (!res.ok) throw new Error('Failed to fetch spring details');
    return res.json();
  },

  async checkDuplicateSpring(data: {
    name: string;
    village: string;
    district: string;
    latitude?: number;
    longitude?: number;
  }): Promise<{ hasDuplicates: boolean; potentialDuplicates: any[] }> {
    const res = await fetch('/api/springs/check-duplicate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async proposeSpring(data: Partial<Spring>): Promise<{ springId: string; message: string }> {
    const res = await fetch('/api/springs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || 'Failed to register spring');
    }
    return res.json();
  },

  // Reports
  async submitReport(formData: FormData): Promise<{
    reportId: string;
    initialStatus: string;
    message: string;
    report: Report;
    aiAdvisory?: any;
  }> {
    const res = await fetch('/api/reports', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: formData
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || data.error || 'Failed to submit report');
    }
    return data;
  },

  async getReports(params: Record<string, string> = {}): Promise<{ reports: Report[] }> {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`/api/reports?${query}`, { headers: getAuthHeaders() });
    if (!res.ok) throw new Error('Failed to fetch reports');
    return res.json();
  },

  async getReportById(id: string): Promise<{ report: Report }> {
    const res = await fetch(`/api/reports/${id}`, { headers: getAuthHeaders() });
    if (!res.ok) throw new Error('Failed to fetch report');
    return res.json();
  },

  async verifyReport(
    id: string,
    payload: {
      reviewStatus: string;
      riskCategory?: string;
      riskExplanation?: string;
      internalNotes?: string;
    }
  ): Promise<{ message: string; report: Report }> {
    const res = await fetch(`/api/reports/${id}/verify`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || data.error || 'Failed to verify report');
    return data;
  },

  // Field Inspections
  async getInspections(params: Record<string, string> = {}): Promise<{ inspections: FieldVisit[] }> {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`/api/inspections?${query}`, { headers: getAuthHeaders() });
    if (!res.ok) throw new Error('Failed to fetch field visits');
    return res.json();
  },

  async scheduleInspection(payload: {
    springId: string;
    reportId?: string;
    assignedOfficer: string;
    scheduledDate: string;
    notes?: string;
  }): Promise<{ inspection: FieldVisit }> {
    const res = await fetch('/api/inspections', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || data.error || 'Failed to schedule inspection');
    return data;
  },

  async completeInspection(
    id: string,
    payload: Partial<FieldVisit>
  ): Promise<{ inspection: FieldVisit }> {
    const res = await fetch(`/api/inspections/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || data.error || 'Failed to update inspection');
    return data;
  },

  // Restoration Actions
  async getRestorations(params: Record<string, string> = {}): Promise<{ restorations: RestorationAction[] }> {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`/api/restorations?${query}`, { headers: getAuthHeaders() });
    if (!res.ok) throw new Error('Failed to fetch restoration actions');
    return res.json();
  },

  async proposeRestoration(payload: Partial<RestorationAction>): Promise<{ restoration: RestorationAction }> {
    const res = await fetch('/api/restorations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || data.error || 'Failed to propose restoration');
    return data;
  },

  async updateRestoration(id: string, payload: Partial<RestorationAction>): Promise<{ restoration: RestorationAction }> {
    const res = await fetch(`/api/restorations/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || data.error || 'Failed to update restoration');
    return data;
  },

  // Analytics
  async getDashboardAnalytics(district = 'ALL', includeDemo = true): Promise<{
    metrics: DashboardMetrics;
    districtDistribution: { district: string; count: number }[];
    flowDistribution: { flow_status: string; count: number }[];
    sourceTypeDistribution: { source_type: string; count: number }[];
    measuredFlowTrends: any[];
    dataCoverageNotice: { isDemoDataIncluded: boolean; disclaimer: string };
  }> {
    const res = await fetch(`/api/analytics/dashboard?district=${district}&include_demo=${includeDemo}`, {
      headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error('Failed to fetch dashboard metrics');
    return res.json();
  },

  // Integrations Health
  async getIntegrationsHealth(): Promise<any> {
    const res = await fetch('/api/integrations/health', { headers: getAuthHeaders() });
    if (!res.ok) throw new Error('Failed to fetch integrations health');
    return res.json();
  },

  async triggerTestSync(): Promise<any> {
    const res = await fetch('/api/integrations/test-sync', {
      method: 'POST',
      headers: getAuthHeaders()
    });
    return res.json();
  },

  // Audit
  async getAuditLogs(): Promise<{ logs: AuditLog[] }> {
    const res = await fetch('/api/audit/logs', { headers: getAuthHeaders() });
    if (!res.ok) throw new Error('Failed to fetch audit logs');
    return res.json();
  }
};
