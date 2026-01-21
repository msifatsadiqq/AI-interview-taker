import { NextRequest, NextResponse } from "next/server";
import {
  getUserNotifications,
  getUnreadCount,
  markAsRead,
  deleteNotification,
} from "@/lib/actions/notifications.action";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");
    const unreadOnly = searchParams.get("unreadOnly") === "true";
    const limit = searchParams.get("limit");

    if (!userId) {
      return NextResponse.json(
        { success: false, error: "User ID required" },
        { status: 400 }
      );
    }

    const result = await getUserNotifications(
      userId,
      limit ? parseInt(limit) : 50,
      unreadOnly
    );

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, notifications: result.notifications });
  } catch (error: any) {
    console.error("Error fetching notifications:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
