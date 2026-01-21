"use server";

import { db } from "@/firebase/admin";
import { FieldValue } from "firebase-admin/firestore";

/**
 * Create interview slots for a campaign
 */
export async function createInterviewSlots(
  params: CreateInterviewSlotsParams
): Promise<{
  success: boolean;
  slotIds?: string[];
  error?: string;
}> {
  try {
    const { campaignId, userId, slots } = params;

    // Verify campaign exists and user has access
    const campaignDoc = await db
      .collection("job-campaigns")
      .doc(campaignId)
      .get();

    if (!campaignDoc.exists) {
      return { success: false, error: "Campaign not found" };
    }

    const campaign = campaignDoc.data() as Omit<JobCampaign, "id">;

    if (campaign.userId !== userId) {
      return { success: false, error: "Unauthorized access" };
    }

    const slotIds: string[] = [];

    // Create each slot
    for (const slot of slots) {
      const interviewSlot: Omit<InterviewSlot, "id"> = {
        campaignId,
        startTime: slot.startTime,
        endTime: slot.endTime,
        status: "available",
        maxConcurrentInterviews: slot.maxConcurrentInterviews || 1,
        currentBookings: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const slotRef = await db.collection("interview-slots").add(interviewSlot);
      slotIds.push(slotRef.id);
    }

    return { success: true, slotIds };
  } catch (error) {
    console.error("Error creating interview slots:", error);
    return { success: false, error: "Failed to create interview slots" };
  }
}

/**
 * Get available slots for a campaign
 */
export async function getAvailableSlots(
  campaignId: string,
  startDate?: string,
  endDate?: string
): Promise<{
  success: boolean;
  slots?: InterviewSlot[];
  error?: string;
}> {
  try {
    let query = db
      .collection("interview-slots")
      .where("campaignId", "==", campaignId)
      .where("status", "==", "available")
      .orderBy("startTime", "asc");

    if (startDate) {
      query = query.where("startTime", ">=", startDate);
    }

    if (endDate) {
      query = query.where("startTime", "<=", endDate);
    }

    const snapshot = await query.get();

    const slots: InterviewSlot[] = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...(doc.data() as Omit<InterviewSlot, "id">),
    }));

    return { success: true, slots };
  } catch (error) {
    console.error("Error fetching available slots:", error);
    return { success: false, error: "Failed to fetch available slots" };
  }
}

/**
 * Get all slots for a campaign (admin view)
 */
export async function getCampaignSlots(
  campaignId: string,
  userId: string,
  filters?: {
    status?: InterviewSlotStatus;
    startDate?: string;
    endDate?: string;
  }
): Promise<{
  success: boolean;
  slots?: InterviewSlot[];
  error?: string;
}> {
  try {
    // Verify campaign ownership
    const campaignDoc = await db
      .collection("job-campaigns")
      .doc(campaignId)
      .get();

    if (!campaignDoc.exists) {
      return { success: false, error: "Campaign not found" };
    }

    const campaign = campaignDoc.data() as Omit<JobCampaign, "id">;

    if (campaign.userId !== userId) {
      return { success: false, error: "Unauthorized access" };
    }

    let query = db
      .collection("interview-slots")
      .where("campaignId", "==", campaignId)
      .orderBy("startTime", "asc");

    if (filters?.status) {
      query = query.where("status", "==", filters.status);
    }

    if (filters?.startDate) {
      query = query.where("startTime", ">=", filters.startDate);
    }

    if (filters?.endDate) {
      query = query.where("startTime", "<=", filters.endDate);
    }

    const snapshot = await query.get();

    const slots: InterviewSlot[] = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...(doc.data() as Omit<InterviewSlot, "id">),
    }));

    return { success: true, slots };
  } catch (error) {
    console.error("Error fetching campaign slots:", error);
    return { success: false, error: "Failed to fetch campaign slots" };
  }
}

/**
 * Delete interview slot
 */
export async function deleteInterviewSlot(
  slotId: string,
  userId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const slotDoc = await db.collection("interview-slots").doc(slotId).get();

    if (!slotDoc.exists) {
      return { success: false, error: "Slot not found" };
    }

    const slot = slotDoc.data() as Omit<InterviewSlot, "id">;

    // Verify campaign ownership
    const campaignDoc = await db
      .collection("job-campaigns")
      .doc(slot.campaignId)
      .get();

    if (!campaignDoc.exists) {
      return { success: false, error: "Campaign not found" };
    }

    const campaign = campaignDoc.data() as Omit<JobCampaign, "id">;

    if (campaign.userId !== userId) {
      return { success: false, error: "Unauthorized access" };
    }

    // Check if slot is booked
    if (slot.status === "booked") {
      return {
        success: false,
        error: "Cannot delete a booked slot. Cancel the booking first.",
      };
    }

    await db.collection("interview-slots").doc(slotId).delete();

    return { success: true };
  } catch (error) {
    console.error("Error deleting interview slot:", error);
    return { success: false, error: "Failed to delete interview slot" };
  }
}

/**
 * Generate slots automatically based on date range and settings
 */
export async function generateAutoSlots(
  campaignId: string,
  userId: string,
  config: {
    startDate: string; // ISO date string
    endDate: string; // ISO date string
    workingHoursStart: string; // HH:mm format (e.g., "09:00")
    workingHoursEnd: string; // HH:mm format (e.g., "17:00")
    slotDuration: number; // minutes
    bufferTime: number; // minutes between slots
    workingDays: number[]; // 0-6 (Sunday-Saturday)
    maxConcurrentInterviews?: number;
    timezone?: string;
  }
): Promise<{
  success: boolean;
  slotsCreated?: number;
  error?: string;
}> {
  try {
    // Verify campaign ownership
    const campaignDoc = await db
      .collection("job-campaigns")
      .doc(campaignId)
      .get();

    if (!campaignDoc.exists) {
      return { success: false, error: "Campaign not found" };
    }

    const campaign = campaignDoc.data() as Omit<JobCampaign, "id">;

    if (campaign.userId !== userId) {
      return { success: false, error: "Unauthorized access" };
    }

    const {
      startDate,
      endDate,
      workingHoursStart,
      workingHoursEnd,
      slotDuration,
      bufferTime,
      workingDays,
      maxConcurrentInterviews = 1,
      timezone = "UTC",
    } = config;

    const slots: Omit<InterviewSlot, "id">[] = [];
    const start = new Date(startDate);
    const end = new Date(endDate);

    // Parse working hours
    const [startHour, startMinute] = workingHoursStart.split(":").map(Number);
    const [endHour, endMinute] = workingHoursEnd.split(":").map(Number);

    // Iterate through each day
    const currentDate = new Date(start);
    while (currentDate <= end) {
      const dayOfWeek = currentDate.getDay();

      // Check if it's a working day
      if (workingDays.includes(dayOfWeek)) {
        // Create slots for this day
        let slotStart = new Date(currentDate);
        slotStart.setHours(startHour, startMinute, 0, 0);

        const dayEnd = new Date(currentDate);
        dayEnd.setHours(endHour, endMinute, 0, 0);

        while (slotStart < dayEnd) {
          const slotEnd = new Date(slotStart);
          slotEnd.setMinutes(slotEnd.getMinutes() + slotDuration);

          // Only add slot if it doesn't exceed working hours
          if (slotEnd <= dayEnd) {
            slots.push({
              campaignId,
              startTime: slotStart.toISOString(),
              endTime: slotEnd.toISOString(),
              status: "available",
              maxConcurrentInterviews,
              currentBookings: 0,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            });
          }

          // Move to next slot
          slotStart = new Date(slotEnd);
          slotStart.setMinutes(slotStart.getMinutes() + bufferTime);
        }
      }

      // Move to next day
      currentDate.setDate(currentDate.getDate() + 1);
    }

    // Batch create slots
    const batch = db.batch();
    slots.forEach((slot) => {
      const slotRef = db.collection("interview-slots").doc();
      batch.set(slotRef, slot);
    });

    await batch.commit();

    return { success: true, slotsCreated: slots.length };
  } catch (error) {
    console.error("Error generating auto slots:", error);
    return { success: false, error: "Failed to generate slots" };
  }
}

/**
 * Cancel a booked slot and make it available again
 */
export async function cancelSlotBooking(
  slotId: string,
  userId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const slotDoc = await db.collection("interview-slots").doc(slotId).get();

    if (!slotDoc.exists) {
      return { success: false, error: "Slot not found" };
    }

    const slot = slotDoc.data() as Omit<InterviewSlot, "id">;

    // Verify campaign ownership
    const campaignDoc = await db
      .collection("job-campaigns")
      .doc(slot.campaignId)
      .get();

    if (!campaignDoc.exists) {
      return { success: false, error: "Campaign not found" };
    }

    const campaign = campaignDoc.data() as Omit<JobCampaign, "id">;

    if (campaign.userId !== userId) {
      return { success: false, error: "Unauthorized access" };
    }

    // Update slot
    await db.collection("interview-slots").doc(slotId).update({
      status: "available",
      candidateInvitationId: FieldValue.delete(),
      currentBookings: FieldValue.increment(-1),
      updatedAt: new Date().toISOString(),
    });

    // Update associated invitation if exists
    if (slot.candidateInvitationId) {
      await db
        .collection("candidate-invitations")
        .doc(slot.candidateInvitationId)
        .update({
          scheduledSlotId: FieldValue.delete(),
          scheduledStartTime: FieldValue.delete(),
          scheduledEndTime: FieldValue.delete(),
          status: "sent",
          updatedAt: new Date().toISOString(),
        });
    }

    return { success: true };
  } catch (error) {
    console.error("Error cancelling slot booking:", error);
    return { success: false, error: "Failed to cancel slot booking" };
  }
}
