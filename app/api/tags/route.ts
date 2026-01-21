import { NextRequest, NextResponse } from "next/server";
import {
  createTag,
  getCompanyTags,
  searchTags,
  getPopularTags,
} from "@/lib/actions/tags.action";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const companyId = searchParams.get("companyId");
    const category = searchParams.get("category") as
      | "skill"
      | "quality"
      | "issue"
      | "status"
      | "custom"
      | undefined;
    const searchQuery = searchParams.get("search");
    const limit = searchParams.get("limit");

    if (!companyId) {
      return NextResponse.json(
        { success: false, error: "Company ID required" },
        { status: 400 }
      );
    }

    // Popular tags
    if (limit) {
      const tags = await getPopularTags(companyId, parseInt(limit));
      return NextResponse.json({ success: true, tags });
    }

    // Search tags
    if (searchQuery) {
      const tags = await searchTags(companyId, searchQuery);
      return NextResponse.json({ success: true, tags });
    }

    // Get all company tags (with optional category filter)
    const tags = await getCompanyTags(companyId, category);
    return NextResponse.json({ success: true, tags });
  } catch (error: any) {
    console.error("Error fetching tags:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, category, color, description, companyId, createdBy, createdByName } = body;

    if (!name || !category || !color || !companyId || !createdBy || !createdByName) {
      return NextResponse.json(
        { success: false, error: "Missing required fields" },
        { status: 400 }
      );
    }

    const result = await createTag(
      name,
      category,
      color,
      companyId,
      createdBy,
      createdByName,
      description || ""
    );

    if (result.success) {
      return NextResponse.json({ success: true, tagId: result.tagId });
    } else {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      );
    }
  } catch (error: any) {
    console.error("Error creating tag:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
