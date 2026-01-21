import { NextRequest, NextResponse } from 'next/server';
import { createCompany } from '@/lib/actions/company.action';

export async function POST(req: NextRequest) {
  try {
    const { name, ownerUserId } = await req.json();

    if (!name || !ownerUserId) {
      return NextResponse.json(
        { success: false, error: 'Missing name or ownerUserId' },
        { status: 400 }
      );
    }

    const result = await createCompany({ name, ownerUserId });

    if (!result.success) {
      return NextResponse.json(result, { status: 400 });
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error('Create company error', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
