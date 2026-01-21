"use server";

import { db } from "@/firebase/admin";

// Queue Types
interface QueueJob {
  id: string;
  campaignId: string;
  companyId: string;
  type: 'bulk-invite' | 'bulk-reminder' | 'bulk-status-update';
  candidateEmails: string[];
  totalCandidates: number;
  processedCandidates: number;
  successCount: number;
  failureCount: number;
  status: 'pending' | 'processing' | 'paused' | 'completed' | 'failed';
  errors: Array<{ email: string; error: string }>;
  progress: number; // 0-100
  startedAt?: string;
  completedAt?: string;
  createdBy: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
  retryAttempts: number;
  maxRetries: number;
  metadata?: Record<string, any>;
}

// Create queue job
export async function createQueueJob(
  campaignId: string,
  companyId: string,
  type: QueueJob['type'],
  candidateEmails: string[],
  userId: string,
  userName: string,
  metadata?: Record<string, any>
): Promise<{ success: boolean; error?: string; jobId?: string }> {
  try {
    const job: Omit<QueueJob, 'id'> = {
      campaignId,
      companyId,
      type,
      candidateEmails,
      totalCandidates: candidateEmails.length,
      processedCandidates: 0,
      successCount: 0,
      failureCount: 0,
      status: 'pending',
      errors: [],
      progress: 0,
      createdBy: userId,
      createdByName: userName,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      retryAttempts: 0,
      maxRetries: 3,
      metadata,
    };

    const docRef = await db.collection('queue-jobs').add(job);

    return { success: true, jobId: docRef.id };
  } catch (error: any) {
    console.error('Failed to create queue job:', error);
    return {
      success: false,
      error: error.message || 'Failed to create queue job',
    };
  }
}

// Get queue job
export async function getQueueJob(
  jobId: string
): Promise<{ success: boolean; error?: string; job?: QueueJob }> {
  try {
    const doc = await db.collection('queue-jobs').doc(jobId).get();

    if (!doc.exists) {
      return { success: false, error: 'Job not found' };
    }

    const job = {
      id: doc.id,
      ...doc.data(),
    } as QueueJob;

    return { success: true, job };
  } catch (error: any) {
    console.error('Failed to get queue job:', error);
    return {
      success: false,
      error: error.message || 'Failed to fetch job',
    };
  }
}

// Get company queue jobs
export async function getCompanyQueueJobs(
  companyId: string,
  status?: QueueJob['status'],
  limit: number = 50
): Promise<{ success: boolean; error?: string; jobs?: QueueJob[] }> {
  try {
    let query = db
      .collection('queue-jobs')
      .where('companyId', '==', companyId);

    if (status) {
      query = query.where('status', '==', status);
    }

    const snapshot = await query
      .orderBy('createdAt', 'desc')
      .limit(limit)
      .get();

    const jobs = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    })) as QueueJob[];

    return { success: true, jobs };
  } catch (error: any) {
    console.error('Failed to get company queue jobs:', error);
    return {
      success: false,
      error: error.message || 'Failed to fetch jobs',
    };
  }
}

// Update queue job status
export async function updateQueueJobStatus(
  jobId: string,
  status: QueueJob['status'],
  updates?: {
    processedCandidates?: number;
    successCount?: number;
    failureCount?: number;
    errors?: Array<{ email: string; error: string }>;
    progress?: number;
    startedAt?: string;
    completedAt?: string;
  }
): Promise<{ success: boolean; error?: string }> {
  try {
    const updateData: any = {
      status,
      updatedAt: new Date().toISOString(),
      ...updates,
    };

    if (status === 'processing' && !updates?.startedAt) {
      updateData.startedAt = new Date().toISOString();
    }

    if ((status === 'completed' || status === 'failed') && !updates?.completedAt) {
      updateData.completedAt = new Date().toISOString();
    }

    await db.collection('queue-jobs').doc(jobId).update(updateData);

    return { success: true };
  } catch (error: any) {
    console.error('Failed to update queue job:', error);
    return {
      success: false,
      error: error.message || 'Failed to update job',
    };
  }
}

// Process queue job (simplified - actual processing would be done in background worker)
export async function processQueueJob(
  jobId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { success, job } = await getQueueJob(jobId);

    if (!success || !job) {
      return { success: false, error: 'Job not found' };
    }

    if (job.status !== 'pending') {
      return { success: false, error: 'Job is not in pending status' };
    }

    // Mark as processing
    await updateQueueJobStatus(jobId, 'processing');

    // Process candidates in batches
    const batchSize = 10;
    let processedCount = 0;
    let successCount = 0;
    let failureCount = 0;
    const errors: Array<{ email: string; error: string }> = [];

    for (let i = 0; i < job.candidateEmails.length; i += batchSize) {
      const batch = job.candidateEmails.slice(i, i + batchSize);

      for (const email of batch) {
        try {
          // Simulate processing (replace with actual logic)
          await processCandidate(email, job.type, job.metadata);
          successCount++;
        } catch (error: any) {
          failureCount++;
          errors.push({ email, error: error.message });
        }
        processedCount++;
      }

      // Update progress
      const progress = Math.floor((processedCount / job.totalCandidates) * 100);
      await updateQueueJobStatus(jobId, 'processing', {
        processedCandidates: processedCount,
        successCount,
        failureCount,
        errors,
        progress,
      });

      // Add delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    // Mark as completed
    await updateQueueJobStatus(jobId, 'completed', {
      processedCandidates: processedCount,
      successCount,
      failureCount,
      errors,
      progress: 100,
    });

    return { success: true };
  } catch (error: any) {
    console.error('Failed to process queue job:', error);
    
    // Mark as failed
    await updateQueueJobStatus(jobId, 'failed');

    return {
      success: false,
      error: error.message || 'Failed to process job',
    };
  }
}

// Simulate candidate processing (replace with actual logic)
async function processCandidate(
  email: string,
  type: QueueJob['type'],
  metadata?: Record<string, any>
): Promise<void> {
  // This would contain actual logic for:
  // - bulk-invite: Send interview invitations
  // - bulk-reminder: Send reminder emails
  // - bulk-status-update: Update candidate statuses
  
  // Simulate processing time
  await new Promise(resolve => setTimeout(resolve, 100));
  
  // Simulate random failures (5% failure rate)
  if (Math.random() < 0.05) {
    throw new Error('Failed to process candidate');
  }
}

// Retry failed job
export async function retryQueueJob(
  jobId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { success, job } = await getQueueJob(jobId);

    if (!success || !job) {
      return { success: false, error: 'Job not found' };
    }

    if (job.retryAttempts >= job.maxRetries) {
      return { success: false, error: 'Max retry attempts reached' };
    }

    // Reset job to pending
    await db.collection('queue-jobs').doc(jobId).update({
      status: 'pending',
      retryAttempts: job.retryAttempts + 1,
      updatedAt: new Date().toISOString(),
    });

    // Restart processing
    await processQueueJob(jobId);

    return { success: true };
  } catch (error: any) {
    console.error('Failed to retry queue job:', error);
    return {
      success: false,
      error: error.message || 'Failed to retry job',
    };
  }
}

// Pause queue job
export async function pauseQueueJob(
  jobId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    await updateQueueJobStatus(jobId, 'paused');
    return { success: true };
  } catch (error: any) {
    console.error('Failed to pause queue job:', error);
    return {
      success: false,
      error: error.message || 'Failed to pause job',
    };
  }
}

// Resume queue job
export async function resumeQueueJob(
  jobId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    await updateQueueJobStatus(jobId, 'processing');
    return { success: true };
  } catch (error: any) {
    console.error('Failed to resume queue job:', error);
    return {
      success: false,
      error: error.message || 'Failed to resume job',
    };
  }
}

// Cancel queue job
export async function cancelQueueJob(
  jobId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    await updateQueueJobStatus(jobId, 'failed');
    return { success: true };
  } catch (error: any) {
    console.error('Failed to cancel queue job:', error);
    return {
      success: false,
      error: error.message || 'Failed to cancel job',
    };
  }
}

// Delete old completed jobs
export async function cleanupCompletedJobs(
  companyId: string,
  daysOld: number = 30
): Promise<{ success: boolean; error?: string; deletedCount?: number }> {
  try {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    const snapshot = await db
      .collection('queue-jobs')
      .where('companyId', '==', companyId)
      .where('status', 'in', ['completed', 'failed'])
      .where('completedAt', '<', cutoffDate.toISOString())
      .get();

    const batch = db.batch();
    snapshot.docs.forEach(doc => {
      batch.delete(doc.ref);
    });

    await batch.commit();

    return { success: true, deletedCount: snapshot.docs.length };
  } catch (error: any) {
    console.error('Failed to cleanup completed jobs:', error);
    return {
      success: false,
      error: error.message || 'Failed to cleanup jobs',
    };
  }
}
