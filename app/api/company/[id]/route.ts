import { NextRequest, NextResponse } from 'next/server';
import { db, auth } from '@/firebase/admin';
import { cookies } from 'next/headers';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const companyId = params.id;

    const doc = await db.collection('companies').doc(companyId).get();

    if (!doc.exists) {
      return NextResponse.json(
        { success: false, error: 'Company not found' },
        { status: 404 }
      );
    }

    const company = { id: doc.id, ...doc.data() };

    return NextResponse.json({
      success: true,
      company
    });
  } catch (error) {
    console.error('Get company error', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Verify authentication
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('session')?.value;

    if (!sessionCookie) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const decodedClaims = await auth.verifySessionCookie(sessionCookie, true);
    const userId = decodedClaims.uid;

    const companyId = params.id;

    // Verify user is a member of the company
    const memberDoc = await db.collection('company-members')
      .where('companyId', '==', companyId)
      .where('userId', '==', userId)
      .limit(1)
      .get();

    if (memberDoc.empty) {
      return NextResponse.json(
        { error: 'Unauthorized - Not a company member' },
        { status: 403 }
      );
    }

    // Get update data
    const body = await req.json();
    const { name, industry, size, website, description } = body;

    // Prepare update data
    const updateData: any = {
      updatedAt: new Date().toISOString(),
    };

    if (name) updateData.name = name;
    if (industry) updateData.industry = industry;
    if (size) updateData.size = size;
    if (website) updateData.website = website;
    if (description !== undefined) updateData.description = description;

    // Update company
    await db.collection('companies').doc(companyId).update(updateData);

    // Get updated company
    const updatedDoc = await db.collection('companies').doc(companyId).get();
    const company = { id: updatedDoc.id, ...updatedDoc.data() };

    return NextResponse.json({
      success: true,
      company
    });
  } catch (error: any) {
    console.error('Update company error', error);
    return NextResponse.json(
      { error: error.message || 'Failed to update company' },
      { status: 500 }
    );
  }
}
