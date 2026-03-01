import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET - جلب جميع الحسابات لشركة معينة
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const companyId = searchParams.get('companyId');
    
    if (!companyId) {
      return NextResponse.json({ error: 'معرف الشركة مطلوب' }, { status: 400 });
    }

    const accounts = await db.account.findMany({
      where: { companyId },
      include: { parent: true },
      orderBy: { code: 'asc' }
    });
    return NextResponse.json(accounts);
  } catch (error) {
    return NextResponse.json({ error: 'خطأ في جلب الحسابات' }, { status: 500 });
  }
}

// POST - إضافة حساب جديد
export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    
    const account = await db.account.create({
      data: {
        companyId: data.companyId,
        code: data.code,
        name: data.name,
        nameEn: data.nameEn,
        parentId: data.parentId || null,
        accountType: data.accountType,
        subType: data.subType,
        level: data.level || 1,
        isLeaf: data.isLeaf || false,
        normalBalance: data.normalBalance || 'DEBIT',
        description: data.description,
      }
    });
    return NextResponse.json(account);
  } catch (error) {
    return NextResponse.json({ error: 'خطأ في إضافة الحساب' }, { status: 500 });
  }
}

// DELETE - حذف حساب
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ error: 'معرف الحساب مطلوب' }, { status: 400 });
    }

    await db.account.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'خطأ في حذف الحساب' }, { status: 500 });
  }
}
