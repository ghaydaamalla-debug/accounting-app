import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { Decimal } from '@prisma/client/runtime/library';

// GET - جلب ميزان المراجعة
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const companyId = searchParams.get('companyId');
    const periodId = searchParams.get('periodId');

    if (!companyId) {
      return NextResponse.json({ error: 'معرف الشركة مطلوب' }, { status: 400 });
    }

    // الحصول على الفترة الحالية إذا لم يتم تحديدها
    let currentPeriodId = periodId;
    if (!currentPeriodId) {
      const currentPeriod = await db.accountingPeriod.findFirst({
        where: { companyId, isCurrent: true }
      });
      currentPeriodId = currentPeriod?.id;
    }

    if (!currentPeriodId) {
      return NextResponse.json({ items: [], period: null });
    }

    const items = await db.trialBalanceItem.findMany({
      where: { companyId, periodId: currentPeriodId },
      include: { account: true },
      orderBy: { account: { code: 'asc' } }
    });

    const period = await db.accountingPeriod.findUnique({
      where: { id: currentPeriodId }
    });

    return NextResponse.json({ items, period });
  } catch (error) {
    return NextResponse.json({ error: 'خطأ في جلب ميزان المراجعة' }, { status: 500 });
  }
}

// POST - حفظ/تحديث ميزان المراجعة
export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    const { companyId, periodId, items } = data;

    if (!companyId || !periodId || !items) {
      return NextResponse.json({ error: 'بيانات ناقصة' }, { status: 400 });
    }

    // حذف البيانات السابقة
    await db.trialBalanceItem.deleteMany({
      where: { companyId, periodId }
    });

    // إدراج البيانات الجديدة
    for (const item of items) {
      await db.trialBalanceItem.create({
        data: {
          companyId,
          periodId,
          accountId: item.accountId,
          openingDebit: new Decimal(item.openingDebit || 0),
          openingCredit: new Decimal(item.openingCredit || 0),
          periodDebit: new Decimal(item.periodDebit || 0),
          periodCredit: new Decimal(item.periodCredit || 0),
          closingDebit: new Decimal(item.closingDebit || 0),
          closingCredit: new Decimal(item.closingCredit || 0),
          notes: item.notes,
        }
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'خطأ في حفظ ميزان المراجعة' }, { status: 500 });
  }
}
