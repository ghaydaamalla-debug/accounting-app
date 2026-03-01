import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { Decimal } from '@prisma/client/runtime/library';

// PUT - تحديث بند ميزان المراجعة
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const {
      openingDebit,
      openingCredit,
      periodDebit,
      periodCredit,
      closingDebit,
      closingCredit,
      notes
    } = body;

    const item = await db.trialBalanceItem.update({
      where: { id },
      data: {
        openingDebit: new Decimal(openingDebit || 0),
        openingCredit: new Decimal(openingCredit || 0),
        periodDebit: new Decimal(periodDebit || 0),
        periodCredit: new Decimal(periodCredit || 0),
        closingDebit: new Decimal(closingDebit || 0),
        closingCredit: new Decimal(closingCredit || 0),
        notes,
      }
    });

    return NextResponse.json(item);
  } catch (error) {
    console.error('Error updating trial balance item:', error);
    return NextResponse.json({ error: 'فشل في تحديث بند ميزان المراجعة' }, { status: 500 });
  }
}

// DELETE - حذف بند ميزان المراجعة
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await db.trialBalanceItem.delete({
      where: { id }
    });

    return NextResponse.json({ message: 'تم حذف البند بنجاح' });
  } catch (error) {
    console.error('Error deleting trial balance item:', error);
    return NextResponse.json({ error: 'فشل في حذف البند' }, { status: 500 });
  }
}
