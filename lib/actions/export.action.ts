"use server";

import { db } from "@/firebase/admin";
import { CandidateProfile, ExportRecord, ExportType } from "@/types";

interface ExportFilters {
  campaignIds?: string[];
  status?: string[];
  safeZone?: boolean;
  tags?: string[];
  minScore?: number;
  maxScore?: number;
  dateFrom?: string;
  dateTo?: string;
}

// Create export record
export async function createExportRecord(
  companyId: string,
  exportType: ExportType,
  filters: ExportFilters,
  userId: string,
  userName: string,
  candidateEmails: string[]
): Promise<{ success: boolean; error?: string; exportId?: string }> {
  try {
    const exportRecord: Omit<ExportRecord, 'id'> = {
      companyId,
      exportType,
      format: 'candidates',
      candidateEmails,
      filters,
      status: 'pending',
      shareEnabled: false,
      downloadCount: 0,
      createdBy: userId,
      createdByName: userName,
      createdAt: new Date().toISOString(),
    };

    const docRef = await db.collection('exports').add(exportRecord);

    return { success: true, exportId: docRef.id };
  } catch (error: any) {
    console.error('Failed to create export record:', error);
    return {
      success: false,
      error: error.message || 'Failed to create export record',
    };
  }
}

// Get export record
export async function getExportRecord(
  exportId: string
): Promise<{ success: boolean; error?: string; export?: ExportRecord }> {
  try {
    const exportDoc = await db.collection('exports').doc(exportId).get();

    if (!exportDoc.exists) {
      return { success: false, error: 'Export not found' };
    }

    const exportData = {
      id: exportDoc.id,
      ...exportDoc.data(),
    } as ExportRecord;

    return { success: true, export: exportData };
  } catch (error: any) {
    console.error('Failed to get export record:', error);
    return {
      success: false,
      error: error.message || 'Failed to fetch export record',
    };
  }
}

// Update export record status
async function updateExportRecord(
  exportId: string,
  updates: {
    status?: 'pending' | 'processing' | 'completed' | 'failed';
    downloadUrl?: string;
    candidateCount?: number;
    error?: string;
    completedAt?: string;
  }
): Promise<{ success: boolean; error?: string }> {
  try {
    await db.collection('exports').doc(exportId).update(updates);
    return { success: true };
  } catch (error: any) {
    console.error('Failed to update export record:', error);
    return {
      success: false,
      error: error.message || 'Failed to update export record',
    };
  }
}

// Fetch candidates based on filters
async function fetchCandidatesForExport(
  companyId: string,
  filters: ExportFilters
): Promise<CandidateProfile[]> {
  let query = db
    .collection('candidate-profiles')
    .where('companyId', '==', companyId);

  // Apply filters
  if (filters.campaignIds && filters.campaignIds.length > 0) {
    query = query.where('campaignId', 'in', filters.campaignIds.slice(0, 10));
  }

  if (filters.status && filters.status.length > 0) {
    query = query.where('status', 'in', filters.status.slice(0, 10));
  }

  if (filters.safeZone !== undefined) {
    query = query.where('safeZone.status', '==', filters.safeZone ? 'shortlisted' : null);
  }

  const snapshot = await query.get();
  let candidates = snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  })) as CandidateProfile[];

  // Apply client-side filters
  if (filters.tags && filters.tags.length > 0) {
    candidates = candidates.filter(c =>
      filters.tags!.some(tag => c.tags?.includes(tag))
    );
  }

  if (filters.minScore !== undefined) {
    candidates = candidates.filter(c => (c.averageScore || 0) >= filters.minScore!);
  }

  if (filters.maxScore !== undefined) {
    candidates = candidates.filter(c => (c.averageScore || 0) <= filters.maxScore!);
  }

  if (filters.dateFrom) {
    candidates = candidates.filter(c => c.createdAt >= filters.dateFrom!);
  }

  if (filters.dateTo) {
    candidates = candidates.filter(c => c.createdAt <= filters.dateTo!);
  }

  return candidates;
}

// Export candidates to CSV
export async function exportCandidatesToCSV(
  companyId: string,
  filters: ExportFilters,
  userId: string,
  userName: string
): Promise<{ success: boolean; error?: string; csvData?: string; filename?: string }> {
  try {
    // Fetch candidates first
    const candidates = await fetchCandidatesForExport(companyId, filters);

    if (candidates.length === 0) {
      return { success: false, error: 'No candidates match the filters' };
    }

    // Create export record
    const { success, exportId, error } = await createExportRecord(
      companyId,
      'csv',
      filters,
      userId,
      userName,
      candidates.map(c => c.email)
    );

    if (!success || !exportId) {
      return { success: false, error };
    }

    // Update status to processing
    await updateExportRecord(exportId, { status: 'processing' });

    // Generate CSV
    const headers = [
      'Email',
      'Name',
      'Phone',
      'Campaign',
      'Status',
      'Average Score',
      'Highest Score',
      'Interview Count',
      'Safe Zone',
      'Safe Zone Rank',
      'Tags',
      'Flags',
      'LinkedIn',
      'Portfolio',
      'Created At',
      'Last Interview',
    ];

    const rows = candidates.map(c => [
      c.email,
      c.name || '',
      c.phone || '',
      (c.campaigns || []).join('; '),
      c.status,
      c.averageScore?.toFixed(2) || '0',
      c.highestScore?.toFixed(2) || '0',
      c.totalInterviews || 0,
      c.safeZone ? 'Yes' : 'No',
      c.safeZoneCampaignId || '',
      (c.tags || []).join('; '),
      (c.flags || []).join('; '),
      c.linkedinUrl || '',
      c.portfolioUrl || '',
      new Date(c.createdAt).toLocaleString(),
      c.lastInterviewAt ? new Date(c.lastInterviewAt).toLocaleString() : '',
    ]);

    const csvData = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')),
    ].join('\n');

    const filename = `candidates-export-${new Date().toISOString().split('T')[0]}.csv`;

    // Update export record
    await updateExportRecord(exportId, {
      status: 'completed',
      completedAt: new Date().toISOString(),
    });

    return { success: true, csvData, filename };
  } catch (error: any) {
    console.error('Failed to export to CSV:', error);
    return {
      success: false,
      error: error.message || 'Failed to export candidates to CSV',
    };
  }
}

// Get company exports history
export async function getCompanyExports(
  companyId: string,
  limit: number = 50
): Promise<{ success: boolean; error?: string; exports?: ExportRecord[] }> {
  try {
    const snapshot = await db
      .collection('exports')
      .where('companyId', '==', companyId)
      .orderBy('createdAt', 'desc')
      .limit(limit)
      .get();

    const exports = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    })) as ExportRecord[];

    return { success: true, exports };
  } catch (error: any) {
    console.error('Failed to get company exports:', error);
    return {
      success: false,
      error: error.message || 'Failed to fetch exports',
    };
  }
}

// Delete old exports (cleanup function)
export async function deleteOldExports(
  companyId: string,
  daysOld: number = 30
): Promise<{ success: boolean; error?: string; deletedCount?: number }> {
  try {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    const snapshot = await db
      .collection('exports')
      .where('companyId', '==', companyId)
      .where('createdAt', '<', cutoffDate.toISOString())
      .get();

    const batch = db.batch();
    snapshot.docs.forEach(doc => {
      batch.delete(doc.ref);
    });

    await batch.commit();

    return { success: true, deletedCount: snapshot.docs.length };
  } catch (error: any) {
    console.error('Failed to delete old exports:', error);
    return {
      success: false,
      error: error.message || 'Failed to delete old exports',
    };
  }
}
