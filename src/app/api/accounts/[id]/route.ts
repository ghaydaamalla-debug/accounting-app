import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET - جلب حساب محدد
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const account = await db.account.findUnique({
      where: { id },
      include: {
        parent: true,
        children: true
      }
    });

    if (!account) {
      return NextResponse.json({ error: 'الحساب غير موجود' }, { status: 404 });
    }

    return NextResponse.json(account);
  } catch (error) {
    console.error('Error fetching account:', error);
    return NextResponse.json({ error: 'فشل في جلب الحساب' }, { status: 500 });
  }
}

// PUT - تحديث حساب
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const {
      name,
      nameEn,
      parentId,
      accountType,
      subType,
      level,
      isLeaf,
      normalBalance,
      description,
      isActive
    } = body;

    const account = await db.account.update({
      where: { id },
      data: {
        name,
        nameEn,
        parentId,
        accountType,
        subType,
        level,
        isLeaf,
        normalBalance,
        description,
        isActive,
      }
    });

    return NextResponse.json(account);
  } catch (error) {
    console.error('Error updating account:', error);
    return NextResponse.json({ error: 'فشل في تحديث الحساب' }, { status: 500 });
  }
}

// DELETE - حذف حساب
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    // التحقق من عدم وجود حسابات فرعية
    const children = await db.account.findMany({
      where: { parentId: id }
    });

    if (children.length > 0) {
      return NextResponse.json({ error: 'لا يمكن حذف حساب له حسابات فرعية' }, { status: 400 });
    }

    await db.account.delete({
      where: { id }
    });

    return NextResponse.json({ message: 'تم حذف الحساب بنجاح' });
  } catch (error) {
    console.error('Error deleting account:', error);
    return NextResponse.json({ error: 'فشل في حذف الحساب' }, { status: 500 });
  }
}
