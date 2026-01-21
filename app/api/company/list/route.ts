import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/firebase/admin';
import { Company, CompanyMember } from '@/types/multi-tenant';

export async function GET(req: NextRequest) {
  try {
    const userId = req.headers.get('x-user-id');

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Get all company memberships for user
    const membershipsSnap = await db
      .collection('company-members')
      .where('userId', '==', userId)
      .get();

    const companyIds = membershipsSnap.docs.map(doc => doc.data().companyId);

    if (companyIds.length === 0) {
      return NextResponse.json({
        success: true,
        companies: [],
        memberships: []
      });
    }

    // Fetch all companies (Firestore doesn't support IN with > 10 items, so chunk if needed)
    const companies: Company[] = [];
    for (const companyId of companyIds) {
      const companyDoc = await db.collection('companies').doc(companyId).get();
      if (companyDoc.exists) {
        companies.push({ id: companyDoc.id, ...companyDoc.data() } as Company);
      }
    }

    const memberships: CompanyMember[] = membershipsSnap.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as CompanyMember[];

    return NextResponse.json({
      success: true,
      companies,
      memberships
    });
  } catch (error) {
    console.error('List companies error', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
