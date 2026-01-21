import { NextRequest, NextResponse } from "next/server";
import {
  createQueueJob,
  getQueueJob,
  getCompanyQueueJobs,
  processQueueJob,
  retryQueueJob,
  pauseQueueJob,
  resumeQueueJob,
  cancelQueueJob,
} from "@/lib/actions/queue.action";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const jobId = searchParams.get("jobId");
    const companyId = searchParams.get("companyId");
    const status = searchParams.get("status") as any;

    if (jobId) {
      const result = await getQueueJob(jobId);
      if (!result.success) {
        return NextResponse.json(
          { success: false, error: result.error },
          { status: 400 }
        );
      }
      return NextResponse.json({ success: true, job: result.job });
    }

    if (companyId) {
      const result = await getCompanyQueueJobs(companyId, status);
      if (!result.success) {
        return NextResponse.json(
          { success: false, error: result.error },
          { status: 400 }
        );
      }
      return NextResponse.json({ success: true, jobs: result.jobs });
    }

    return NextResponse.json(
      { success: false, error: "Invalid request parameters" },
      { status: 400 }
    );
  } catch (error: any) {
    console.error("Error fetching queue jobs:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      action,
      campaignId,
      companyId,
      type,
      candidateEmails,
      userId,
      userName,
      metadata,
      jobId,
    } = body;

    if (action === 'create') {
      const result = await createQueueJob(
        campaignId,
        companyId,
        type,
        candidateEmails,
        userId,
        userName,
        metadata
      );
      if (!result.success) {
        return NextResponse.json(
          { success: false, error: result.error },
          { status: 400 }
        );
      }

      // Start processing the job
      processQueueJob(result.jobId!).catch(console.error);

      return NextResponse.json({ success: true, jobId: result.jobId });
    }

    if (action === 'retry') {
      const result = await retryQueueJob(jobId);
      if (!result.success) {
        return NextResponse.json(
          { success: false, error: result.error },
          { status: 400 }
        );
      }
      return NextResponse.json({ success: true });
    }

    if (action === 'pause') {
      const result = await pauseQueueJob(jobId);
      if (!result.success) {
        return NextResponse.json(
          { success: false, error: result.error },
          { status: 400 }
        );
      }
      return NextResponse.json({ success: true });
    }

    if (action === 'resume') {
      const result = await resumeQueueJob(jobId);
      if (!result.success) {
        return NextResponse.json(
          { success: false, error: result.error },
          { status: 400 }
        );
      }
      return NextResponse.json({ success: true });
    }

    if (action === 'cancel') {
      const result = await cancelQueueJob(jobId);
      if (!result.success) {
        return NextResponse.json(
          { success: false, error: result.error },
          { status: 400 }
        );
      }
      return NextResponse.json({ success: true });
    }

    return NextResponse.json(
      { success: false, error: "Invalid action" },
      { status: 400 }
    );
  } catch (error: any) {
    console.error("Error processing queue action:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
