'use server';

import { db } from '@/firebase/admin';
import { ProctoringViolation, ProctoringSession, ViolationType, ViolationSeverity } from '@/types';

// Log a violation
export async function logProctoringViolation(
  interviewId: string,
  candidateEmail: string,
  type: ViolationType,
  description: string,
  evidenceUrl?: string
): Promise<{ success: boolean; violationId?: string; error?: string }> {
  try {
    const severity = getViolationSeverity(type);

    const violation: Omit<ProctoringViolation, 'id'> = {
      interviewId,
      candidateEmail,
      type,
      severity,
      timestamp: new Date().toISOString(),
      description,
      evidenceUrl,
    };

    const docRef = await db.collection('proctoring-violations').add(violation);

    // Update session violation count
    await updateSessionViolationCount(interviewId);

    console.log(`[PROCTORING] Logged ${type} violation for interview ${interviewId}`);

    return { success: true, violationId: docRef.id };
  } catch (error) {
    console.error('Failed to log violation:', error);
    return { success: false, error: (error as Error).message };
  }
}

// Get violation severity based on type
function getViolationSeverity(type: ViolationType): ViolationSeverity {
  const severityMap: Record<ViolationType, ViolationSeverity> = {
    tab_switch: 'medium',
    fullscreen_exit: 'high',
    copy_attempt: 'high',
    paste_attempt: 'high',
    multiple_faces: 'critical',
    no_face_detected: 'medium',
    hardware_change: 'high',
    phone_detected: 'critical',
    suspicious_movement: 'low',
  };

  return severityMap[type] || 'medium';
}

// Update session violation count
async function updateSessionViolationCount(interviewId: string) {
  try {
    const sessionsRef = db.collection('proctoring-sessions');
    const snapshot = await sessionsRef.where('interviewId', '==', interviewId).limit(1).get();

    if (!snapshot.empty) {
      const sessionDoc = snapshot.docs[0];
      const currentViolations = sessionDoc.data().violations || [];
      
      await sessionDoc.ref.update({
        'violations': currentViolations.length + 1,
        'suspicionScore': Math.min(100, (currentViolations.length + 1) * 10),
        'flagged': currentViolations.length >= 5,
      });
    }
  } catch (error) {
    console.error('Failed to update session violation count:', error);
  }
}

// Create proctoring session
export async function createProctoringSession(
  interviewId: string,
  candidateEmail: string,
  deviceFingerprint: string,
  webcamEnabled: boolean,
  consentData?: {
    consentGiven: boolean;
    consentTimestamp: string;
    consentIpAddress?: string;
    consentUserAgent: string;
    acknowledgedGuidelines: string[];
  }
): Promise<{ success: boolean; sessionId?: string; error?: string }> {
  try {
    const session: Omit<ProctoringSession, 'id'> = {
      interviewId,
      candidateEmail,
      startedAt: new Date().toISOString(),
      violations: [],
      webcamEnabled,
      deviceFingerprint,
      suspicionScore: 0,
      flagged: false,
      // Add consent data if provided
      ...(consentData && {
        consentGiven: consentData.consentGiven,
        consentTimestamp: consentData.consentTimestamp,
        consentIpAddress: consentData.consentIpAddress,
        consentUserAgent: consentData.consentUserAgent,
        acknowledgedGuidelines: consentData.acknowledgedGuidelines,
      }),
    };

    const docRef = await db.collection('proctoring-sessions').add(session);

    console.log(`[PROCTORING] Created session ${docRef.id} for interview ${interviewId}${consentData ? ' with consent' : ''}`);

    return { success: true, sessionId: docRef.id };
  } catch (error) {
    console.error('Failed to create proctoring session:', error);
    return { success: false, error: (error as Error).message };
  }
}

// Get proctoring report
export async function getProctoringReport(
  interviewId: string
): Promise<{ success: boolean; data?: ProctoringSession; error?: string }> {
  try {
    const sessionsRef = db.collection('proctoring-sessions');
    const snapshot = await sessionsRef.where('interviewId', '==', interviewId).limit(1).get();

    if (snapshot.empty) {
      return { success: false, error: 'Session not found' };
    }

    const sessionData = snapshot.docs[0].data();
    
    // Get all violations
    const violationsSnapshot = await db
      .collection('proctoring-violations')
      .where('interviewId', '==', interviewId)
      .get();

    const violations = violationsSnapshot.docs.map((doc: any) => ({
      id: doc.id,
      ...doc.data(),
    })) as ProctoringViolation[];

    const fullSession: ProctoringSession = {
      ...sessionData,
      id: snapshot.docs[0].id,
      violations,
    } as ProctoringSession;

    return { success: true, data: fullSession };
  } catch (error) {
    console.error('Failed to get proctoring report:', error);
    return { success: false, error: (error as Error).message };
  }
}

// Upload recording to Firebase Storage
export async function uploadRecording(
  interviewId: string,
  recordingBlob: Blob
): Promise<{ success: boolean; url?: string; error?: string }> {
  try {
    // Import storage from Firebase Admin
    const { storage } = await import('@/firebase/admin');
    
    // Convert Blob to Buffer for server-side upload
    const arrayBuffer = await recordingBlob.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    
    // Create storage reference
    const bucket = storage.bucket();
    const fileName = `interview-recordings/${interviewId}/${Date.now()}.webm`;
    const file = bucket.file(fileName);
    
    // Upload the file
    await file.save(buffer, {
      metadata: {
        contentType: 'video/webm',
        metadata: {
          interviewId,
          uploadedAt: new Date().toISOString(),
        },
      },
    });
    
    // Make the file publicly accessible (or use signed URLs for better security)
    await file.makePublic();
    
    // Get public URL
    const publicUrl = `https://storage.googleapis.com/${bucket.name}/${fileName}`;
    
    console.log(`[RECORDING] Successfully uploaded ${recordingBlob.size} bytes for interview ${interviewId}`);
    
    return { 
      success: true, 
      url: publicUrl 
    };
  } catch (error) {
    console.error('Failed to upload recording:', error);
    return { success: false, error: (error as Error).message };
  }
}

// End proctoring session
export async function endProctoringSession(
  interviewId: string,
  recordingUrl?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const sessionsRef = db.collection('proctoring-sessions');
    const snapshot = await sessionsRef.where('interviewId', '==', interviewId).limit(1).get();

    if (snapshot.empty) {
      return { success: false, error: 'Session not found' };
    }

    await snapshot.docs[0].ref.update({
      endedAt: new Date().toISOString(),
      recordingUrl: recordingUrl || null,
    });

    return { success: true };
  } catch (error) {
    console.error('Failed to end proctoring session:', error);
    return { success: false, error: (error as Error).message };
  }
}

// Get all proctoring sessions (admin only)
export async function getAllProctoringSessionsAdmin(): Promise<{
  success: boolean;
  sessions?: Array<ProctoringSession & { id: string; violationCount: number }>;
  error?: string;
}> {
  try {
    const sessionsSnapshot = await db
      .collection('proctoring-sessions')
      .orderBy('startedAt', 'desc')
      .limit(100)
      .get();

    const sessions = sessionsSnapshot.docs.map((doc: any) => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        violationCount: data.violations?.length || 0,
      } as ProctoringSession & { id: string; violationCount: number };
    });

    return { success: true, sessions };
  } catch (error) {
    console.error('Failed to get all proctoring sessions:', error);
    return { success: false, error: (error as Error).message };
  }
}
