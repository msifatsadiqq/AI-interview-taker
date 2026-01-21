import { NextRequest, NextResponse } from "next/server";
import { updateTag, deleteTag } from "@/lib/actions/tags.action";

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const tagId = params.id;
    const body = await req.json();
    const { name, category, color, description } = body;

    if (!name || !category || !color) {
      return NextResponse.json(
        { success: false, error: "Missing required fields" },
        { status: 400 }
      );
    }

    await updateTag(tagId, { name, category, color, description });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error updating tag:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const tagId = params.id;

    const result = await deleteTag(tagId);
    
    if (result.success) {
      return NextResponse.json({ success: true });
    } else {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      );
    }
  } catch (error: any) {
    console.error("Error deleting tag:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
