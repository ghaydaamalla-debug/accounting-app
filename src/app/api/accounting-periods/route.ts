import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET - جلب جميع الفترات المحاسبية
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const companyId = searchParams.get('companyId');

    const where = companyId ? { companyId } : {};

    const periods = await db.accountingPeriod.findMany({
      where,
      orderBy: { startDate: 'desc' },
      include: {
        company: { select: { name: true } },
        _count: { select: { trialBalanceItems: true } }
      }
    });

    return NextResponse.json(periods);
  } catch (error) {
    console.error('Error fetching accounting periods:', error);
    return NextResponse.json({ error: 'فشل في جلب الفترات المحاسبية' }, { status: 500 });
  }
}

// POST - إنشاء فترة محاسبية جديدة
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { companyId, name, startDate, endDate, isCurrent } = body;

    if (!companyId || !name || !startDate || !endDate) {
      return NextResponse.json({ error: 'الحقول المطلوبة غير مكتملة' }, { status: 400 });
    }

    // إذا كانت الفترة الحالية، إلغاء تعيين الفترة الحالية السابقة
    if (isCurrent) {
      await db.accountingPeriod.updateMany({
        where: { companyId, isCurrent: true },
        data: { isCurrent: false }
      });
    }

    const period = await db.accountingPeriod.create({
      data: {
        companyId,
        name,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        isCurrent: isCurrent || false,
      }
    });

    return NextResponse.json(period, { status: 201 });
  } catch (error) {
    console.error('Error creating accounting period:', error);
    return NextResponse.json({ error: 'فشل في إنشاء الفترة المحاسبية' }, { status: 500 });
  }
}
