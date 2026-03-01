import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET - جلب شركة محددة
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const company = await db.company.findUnique({
      where: { id },
      include: {
        accounts: {
          orderBy: { code: 'asc' }
        },
        accountingPeriods: {
          orderBy: { startDate: 'desc' }
        }
      }
    });

    if (!company) {
      return NextResponse.json({ error: 'الشركة غير موجودة' }, { status: 404 });
    }

    return NextResponse.json(company);
  } catch (error) {
    console.error('Error fetching company:', error);
    return NextResponse.json({ error: 'فشل في جلب الشركة' }, { status: 500 });
  }
}

// PUT - تحديث شركة
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, nameEn, taxNumber, commercialReg, address, phone, email, isActive } = body;

    const company = await db.company.update({
      where: { id },
      data: {
        name,
        nameEn,
        taxNumber,
        commercialReg,
        address,
        phone,
        email,
        isActive,
      }
    });

    return NextResponse.json(company);
  } catch (error) {
    console.error('Error updating company:', error);
    return NextResponse.json({ error: 'فشل في تحديث الشركة' }, { status: 500 });
  }
}

// DELETE - حذف شركة
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await db.company.delete({
      where: { id }
    });

    return NextResponse.json({ message: 'تم حذف الشركة بنجاح' });
  } catch (error) {
    console.error('Error deleting company:', error);
    return NextResponse.json({ error: 'فشل في حذف الشركة' }, { status: 500 });
  }
}
