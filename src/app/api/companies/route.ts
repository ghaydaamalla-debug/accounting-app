import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET - جلب جميع الشركات
export async function GET() {
  try {
    const companies = await db.company.findMany({
      include: {
        _count: {
          select: { accounts: true, trialBalanceItems: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    return NextResponse.json(companies);
  } catch (error) {
    return NextResponse.json({ error: 'خطأ في جلب الشركات' }, { status: 500 });
  }
}

// POST - إضافة شركة جديدة
export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    const company = await db.company.create({
      data: {
        name: data.name,
        nameEn: data.nameEn,
        taxNumber: data.taxNumber,
        commercialReg: data.commercialReg,
        address: data.address,
        phone: data.phone,
        email: data.email,
      }
    });
    return NextResponse.json(company);
  } catch (error) {
    return NextResponse.json({ error: 'خطأ في إضافة الشركة' }, { status: 500 });
  }
}
