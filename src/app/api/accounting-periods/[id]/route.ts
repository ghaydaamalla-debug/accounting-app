import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET - جلب فترة محاسبية محددة
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const period = await db.accountingPeriod.findUnique({
      where: { id },
      include: {
        company: true,
        trialBalanceItems: {
          include: { account: true }
        }
      }
    });

    if (!period) {
      return NextResponse.json({ error: 'الفترة المحاسبية غير موجودة' }, { status: 404 });
    }

    return NextResponse.json(period);
  } catch (error) {
    console.error('Error fetching accounting period:', error);
    return NextResponse.json({ error: 'فشل في جلب الفترة المحاسبية' }, { status: 500 });
  }
}

// PUT - تحديث فترة محاسبية
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, startDate, endDate, isClosed, isCurrent, companyId } = body;

    // إذا كانت الفترة الحالية، إلغاء تعيين الفترة الحالية السابقة
    if (isCurrent && companyId) {
      await db.accountingPeriod.updateMany({
        where: { companyId, isCurrent: true },
        data: { isCurrent: false }
      });
    }

    const period = await db.accountingPeriod.update({
      where: { id },
      data: {
        name,
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : undefined,
        isClosed,
        isCurrent,
      }
    });

    return NextResponse.json(period);
  } catch (error) {
    console.error('Error updating accounting period:', error);
    return NextResponse.json({ error: 'فشل في تحديث الفترة المحاسبية' }, { status: 500 });
  }
}

// DELETE - حذف فترة محاسبية
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await db.accountingPeriod.delete({
      where: { id }
    });

    return NextResponse.json({ message: 'تم حذف الفترة المحاسبية بنجاح' });
  } catch (error) {
    console.error('Error deleting accounting period:', error);
    return NextResponse.json({ error: 'فشل في حذف الفترة المحاسبية' }, { status: 500 });
  }
}
