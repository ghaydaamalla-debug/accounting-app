import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// POST - إنشاء بيانات تجريبية
export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    const { companyId } = data;

    if (!companyId) {
      return NextResponse.json({ error: 'معرف الشركة مطلوب' }, { status: 400 });
    }

    // إنشاء فترة محاسبية
    const period = await db.accountingPeriod.create({
      data: {
        companyId,
        name: 'السنة المالية 2024',
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-12-31'),
        isCurrent: true,
      }
    });

    // إنشاء شجرة الحسابات
    const accounts = [
      // الأصول المتداولة (11xxxx)
      { code: '1111', name: 'الصندوق', accountType: 'ASSET', subType: 'CURRENT', normalBalance: 'DEBIT', isLeaf: true },
      { code: '1112', name: 'البنك - الحساب الجاري', accountType: 'ASSET', subType: 'CURRENT', normalBalance: 'DEBIT', isLeaf: true },
      { code: '1113', name: 'البنك - حساب الاستثمار', accountType: 'ASSET', subType: 'CURRENT', normalBalance: 'DEBIT', isLeaf: true },
      { code: '1121', name: 'العملاء', accountType: 'ASSET', subType: 'CURRENT', normalBalance: 'DEBIT', isLeaf: true },
      { code: '1123', name: 'مخصص الديون المشكوك في تحصيلها', accountType: 'ASSET', subType: 'CURRENT', normalBalance: 'CREDIT', isLeaf: true },
      { code: '1131', name: 'مخزون المواد الخام', accountType: 'ASSET', subType: 'CURRENT', normalBalance: 'DEBIT', isLeaf: true },
      { code: '1132', name: 'مخزون البضاعة الجاهزة', accountType: 'ASSET', subType: 'CURRENT', normalBalance: 'DEBIT', isLeaf: true },
      { code: '1141', name: 'الإيجار المقدم', accountType: 'ASSET', subType: 'CURRENT', normalBalance: 'DEBIT', isLeaf: true },
      
      // الأصول غير المتداولة (12xxxx)
      { code: '1211', name: 'الأراضي', accountType: 'ASSET', subType: 'NON_CURRENT', normalBalance: 'DEBIT', isLeaf: true },
      { code: '1212', name: 'المباني', accountType: 'ASSET', subType: 'NON_CURRENT', normalBalance: 'DEBIT', isLeaf: true },
      { code: '1213', name: 'الآلات والمعدات', accountType: 'ASSET', subType: 'NON_CURRENT', normalBalance: 'DEBIT', isLeaf: true },
      { code: '1217', name: 'مجمع إهلاك المباني', accountType: 'ASSET', subType: 'NON_CURRENT', normalBalance: 'CREDIT', isLeaf: true },
      { code: '1218', name: 'مجمع إهلاك الآلات', accountType: 'ASSET', subType: 'NON_CURRENT', normalBalance: 'CREDIT', isLeaf: true },
      { code: '1221', name: 'براءات الاختراع', accountType: 'ASSET', subType: 'NON_CURRENT', normalBalance: 'DEBIT', isLeaf: true },
      { code: '1231', name: 'استثمارات طويلة الأجل', accountType: 'ASSET', subType: 'NON_CURRENT', normalBalance: 'DEBIT', isLeaf: true },
      
      // الخصوم المتداولة (21xxxx)
      { code: '2111', name: 'الموردون', accountType: 'LIABILITY', subType: 'CURRENT', normalBalance: 'CREDIT', isLeaf: true },
      { code: '2121', name: 'رواتب مستحقة', accountType: 'LIABILITY', subType: 'CURRENT', normalBalance: 'CREDIT', isLeaf: true },
      { code: '2123', name: 'فوائد مستحقة', accountType: 'LIABILITY', subType: 'CURRENT', normalBalance: 'CREDIT', isLeaf: true },
      { code: '2141', name: 'أوراق الدفع', accountType: 'LIABILITY', subType: 'CURRENT', normalBalance: 'CREDIT', isLeaf: true },
      { code: '2151', name: 'سحوبات بنكية', accountType: 'LIABILITY', subType: 'CURRENT', normalBalance: 'CREDIT', isLeaf: true },
      { code: '2161', name: 'مخصص ضريبة الدخل', accountType: 'LIABILITY', subType: 'CURRENT', normalBalance: 'CREDIT', isLeaf: true },
      
      // الخصوم غير المتداولة (22xxxx)
      { code: '2211', name: 'قروض بنكية طويلة الأجل', accountType: 'LIABILITY', subType: 'NON_CURRENT', normalBalance: 'CREDIT', isLeaf: true },
      { code: '2212', name: 'سندات دين', accountType: 'LIABILITY', subType: 'NON_CURRENT', normalBalance: 'CREDIT', isLeaf: true },
      
      // حقوق الملكية (3xxxx)
      { code: '3112', name: 'رأس المال المدفوع', accountType: 'EQUITY', subType: null, normalBalance: 'CREDIT', isLeaf: true },
      { code: '3121', name: 'الاحتياطي القانوني', accountType: 'EQUITY', subType: null, normalBalance: 'CREDIT', isLeaf: true },
      { code: '3141', name: 'الأرباح المدورة', accountType: 'EQUITY', subType: null, normalBalance: 'CREDIT', isLeaf: true },
      
      // الإيرادات (4xxxx)
      { code: '4111', name: 'مبيعات السلع', accountType: 'REVENUE', subType: null, normalBalance: 'CREDIT', isLeaf: true },
      { code: '4112', name: 'مبيعات الخدمات', accountType: 'REVENUE', subType: null, normalBalance: 'CREDIT', isLeaf: true },
      { code: '4121', name: 'إيرادات الاستثمارات', accountType: 'REVENUE', subType: null, normalBalance: 'CREDIT', isLeaf: true },
      { code: '4131', name: 'المبيعات المرتجعة', accountType: 'REVENUE', subType: null, normalBalance: 'DEBIT', isLeaf: true },
      
      // تكلفة المبيعات (51xxxx)
      { code: '5111', name: 'تكلفة البضاعة المباعة', accountType: 'EXPENSE', subType: null, normalBalance: 'DEBIT', isLeaf: true },
      { code: '5112', name: 'مواد مباشرة', accountType: 'EXPENSE', subType: null, normalBalance: 'DEBIT', isLeaf: true },
      { code: '5113', name: 'أجور مباشرة', accountType: 'EXPENSE', subType: null, normalBalance: 'DEBIT', isLeaf: true },
      
      // مصاريف البيع (52xxxx)
      { code: '5211', name: 'رواتب مندوبي المبيعات', accountType: 'EXPENSE', subType: null, normalBalance: 'DEBIT', isLeaf: true },
      { code: '5212', name: 'عمولات المبيعات', accountType: 'EXPENSE', subType: null, normalBalance: 'DEBIT', isLeaf: true },
      { code: '5215', name: 'الإعلان والترويج', accountType: 'EXPENSE', subType: null, normalBalance: 'DEBIT', isLeaf: true },
      
      // مصاريف إدارية (53xxxx)
      { code: '5311', name: 'رواتب ومزايا الموظفين', accountType: 'EXPENSE', subType: null, normalBalance: 'DEBIT', isLeaf: true },
      { code: '5312', name: 'الإيجارات', accountType: 'EXPENSE', subType: null, normalBalance: 'DEBIT', isLeaf: true },
      { code: '5316', name: 'الإهلاك', accountType: 'EXPENSE', subType: null, normalBalance: 'DEBIT', isLeaf: true },
      { code: '5318', name: 'مصاريف تأمين', accountType: 'EXPENSE', subType: null, normalBalance: 'DEBIT', isLeaf: true },
      
      // مصاريف أخرى (55xxxx)
      { code: '5511', name: 'فوائد القروض', accountType: 'EXPENSE', subType: null, normalBalance: 'DEBIT', isLeaf: true },
      { code: '5521', name: 'ضريبة الدخل', accountType: 'EXPENSE', subType: null, normalBalance: 'DEBIT', isLeaf: true },
    ];

    for (const acc of accounts) {
      await db.account.create({
        data: {
          companyId,
          code: acc.code,
          name: acc.name,
          accountType: acc.accountType,
          subType: acc.subType,
          normalBalance: acc.normalBalance,
          isLeaf: acc.isLeaf,
          level: acc.code.length === 4 ? 2 : 1,
        }
      });
    }

    // إنشاء ميزان مراجعة تجريبي
    const trialBalanceData = [
      { code: '1111', debit: 867000, credit: 0 },
      { code: '1112', debit: 520000, credit: 0 },
      { code: '1113', debit: 180000, credit: 0 },
      { code: '1121', debit: 950000, credit: 0 },
      { code: '1123', debit: 0, credit: 47500 },
      { code: '1131', debit: 280000, credit: 0 },
      { code: '1132', debit: 450000, credit: 0 },
      { code: '1141', debit: 36000, credit: 0 },
      { code: '1211', debit: 3500000, credit: 0 },
      { code: '1212', debit: 4200000, credit: 0 },
      { code: '1213', debit: 1850000, credit: 0 },
      { code: '1217', debit: 0, credit: 840000 },
      { code: '1218', debit: 0, credit: 555000 },
      { code: '1221', debit: 150000, credit: 0 },
      { code: '1231', debit: 650000, credit: 0 },
      { code: '2111', debit: 0, credit: 680000 },
      { code: '2121', debit: 0, credit: 85000 },
      { code: '2123', debit: 0, credit: 15000 },
      { code: '2141', debit: 0, credit: 75000 },
      { code: '2151', debit: 0, credit: 180000 },
      { code: '2161', debit: 0, credit: 55000 },
      { code: '2211', debit: 0, credit: 850000 },
      { code: '2212', debit: 0, credit: 500000 },
      { code: '3112', debit: 0, credit: 4000000 },
      { code: '3121', debit: 0, credit: 350000 },
      { code: '3141', debit: 0, credit: 580000 },
      { code: '4111', debit: 0, credit: 8500000 },
      { code: '4112', debit: 0, credit: 1250000 },
      { code: '4121', debit: 0, credit: 45000 },
      { code: '4131', debit: 85000, credit: 0 },
      { code: '5111', debit: 4850000, credit: 0 },
      { code: '5112', debit: 1250000, credit: 0 },
      { code: '5113', debit: 680000, credit: 0 },
      { code: '5211', debit: 285000, credit: 0 },
      { code: '5212', debit: 195000, credit: 0 },
      { code: '5215', debit: 165000, credit: 0 },
      { code: '5311', debit: 485000, credit: 0 },
      { code: '5312', debit: 180000, credit: 0 },
      { code: '5316', debit: 385000, credit: 0 },
      { code: '5318', debit: 55000, credit: 0 },
      { code: '5511', debit: 125000, credit: 0 },
      { code: '5521', debit: 285000, credit: 0 },
    ];

    for (const item of trialBalanceData) {
      const account = await db.account.findFirst({
        where: { companyId, code: item.code }
      });
      
      if (account) {
        await db.trialBalanceItem.create({
          data: {
            companyId,
            periodId: period.id,
            accountId: account.id,
            closingDebit: item.debit,
            closingCredit: item.credit,
            periodDebit: item.debit,
            periodCredit: item.credit,
          }
        });
      }
    }

    return NextResponse.json({ success: true, period, accountsCount: accounts.length });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'خطأ في إنشاء البيانات التجريبية' }, { status: 500 });
  }
}
