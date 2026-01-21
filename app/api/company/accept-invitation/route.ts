import { NextRequest, NextResponse } from 'next/server';
import { acceptCompanyInvitation } from '@/lib/actions/company.action';

export async function POST(req: NextRequest) {
  try {
    const { token, userId } = await req.json();

    if (!token || !userId) {
      return NextResponse.json(
        { success: false, error: 'Missing token or userId' },
        { status: 400 }
      );
    }

    const result = await acceptCompanyInvitation(token, userId);

    if (!result.success) {
      return NextResponse.json(result, { status: 400 });
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error('Accept invitation error', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
