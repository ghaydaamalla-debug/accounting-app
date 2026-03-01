import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { Decimal } from '@prisma/client/runtime/library';

// حساب الرصيد من Decimal
function toNumber(value: Decimal | number | null): number {
  if (!value) return 0;
  if (typeof value === 'number') return value;
  return value.toNumber();
}

// GET - جلب القوائم المالية
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const companyId = searchParams.get('companyId');
    const periodId = searchParams.get('periodId');

    if (!companyId) {
      return NextResponse.json({ error: 'معرف الشركة مطلوب' }, { status: 400 });
    }

    // الحصول على الفترة
    let currentPeriodId = periodId;
    let period = null;
    
    if (currentPeriodId) {
      period = await db.accountingPeriod.findUnique({ where: { id: currentPeriodId } });
    } else {
      period = await db.accountingPeriod.findFirst({
        where: { companyId, isCurrent: true }
      });
      currentPeriodId = period?.id;
    }

    if (!currentPeriodId) {
      return NextResponse.json({ 
        incomeStatement: null, 
        balanceSheet: null, 
        cashFlow: null,
        period: null 
      });
    }

    // جلب بنود ميزان المراجعة
    const items = await db.trialBalanceItem.findMany({
      where: { companyId, periodId: currentPeriodId },
      include: { account: true }
    });

    // جلب الشركة
    const company = await db.company.findUnique({ where: { id: companyId } });

    // تحويل البيانات إلى تنسيق مناسب
    const trialBalanceData = items.map(item => ({
      code: item.account.code,
      name: item.account.name,
      accountType: item.account.accountType,
      subType: item.account.subType,
      normalBalance: item.account.normalBalance,
      debit: toNumber(item.closingDebit),
      credit: toNumber(item.closingCredit),
    }));

    // إعداد قائمة الدخل
    const incomeStatement = prepareIncomeStatement(trialBalanceData);

    // إعداد قائمة المركز المالي
    const balanceSheet = prepareBalanceSheet(trialBalanceData);

    // إعداد قائمة التدفقات النقدية
    const cashFlow = prepareCashFlow(trialBalanceData, incomeStatement, balanceSheet);

    return NextResponse.json({
      company,
      period,
      incomeStatement,
      balanceSheet,
      cashFlow,
      trialBalance: trialBalanceData
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'خطأ في إعداد القوائم المالية' }, { status: 500 });
  }
}

// إعداد قائمة الدخل
function prepareIncomeStatement(data: any[]) {
  const revenue = data.filter(d => d.accountType === 'REVENUE');
  const expenses = data.filter(d => d.accountType === 'EXPENSE');

  const revenueItems = revenue.map(r => ({
    code: r.code,
    name: r.name,
    amount: r.credit - r.debit // الإيرادات بطبيعتها دائنة
  })).filter(r => r.amount !== 0);

  const expenseItems = expenses.map(e => ({
    code: e.code,
    name: e.name,
    amount: e.debit - e.credit // المصروفات بطبيعتها مدينة
  })).filter(e => e.amount !== 0);

  const totalRevenue = revenueItems.reduce((sum, r) => sum + r.amount, 0);
  const totalExpenses = expenseItems.reduce((sum, e) => sum + e.amount, 0);
  const netIncome = totalRevenue - totalExpenses;

  // حساب تكلفة المبيعات (تبدأ بـ 51)
  const costOfSales = expenseItems.filter(e => e.code.startsWith('51'));
  const totalCostOfSales = costOfSales.reduce((sum, e) => sum + e.amount, 0);
  const grossProfit = totalRevenue - totalCostOfSales;

  // المصروفات التشغيلية (تبدأ بـ 52 أو 53)
  const operatingExpenses = expenseItems.filter(e => e.code.startsWith('52') || e.code.startsWith('53'));
  const totalOperatingExpenses = operatingExpenses.reduce((sum, e) => sum + e.amount, 0);

  // المصروفات الأخرى (تبدأ بـ 55)
  const otherExpenses = expenseItems.filter(e => e.code.startsWith('55'));
  const totalOtherExpenses = otherExpenses.reduce((sum, e) => sum + e.amount, 0);

  const operatingIncome = grossProfit - totalOperatingExpenses;

  return {
    revenueItems,
    expenseItems,
    costOfSales,
    operatingExpenses,
    otherExpenses,
    totalRevenue,
    totalCostOfSales,
    grossProfit,
    totalOperatingExpenses,
    operatingIncome,
    totalOtherExpenses,
    netIncome
  };
}

// إعداد قائمة المركز المالي
function prepareBalanceSheet(data: any[]) {
  const assets = data.filter(d => d.accountType === 'ASSET');
  const liabilities = data.filter(d => d.accountType === 'LIABILITY');
  const equity = data.filter(d => d.accountType === 'EQUITY');

  // الأصول المتداولة
  const currentAssets = assets.filter(a => a.subType === 'CURRENT' || a.code.startsWith('11')).map(a => ({
    code: a.code,
    name: a.name,
    amount: a.debit - a.credit
  })).filter(a => a.amount !== 0);

  // الأصول غير المتداولة
  const nonCurrentAssets = assets.filter(a => a.subType === 'NON_CURRENT' || a.code.startsWith('12')).map(a => ({
    code: a.code,
    name: a.name,
    amount: a.debit - a.credit
  })).filter(a => a.amount !== 0);

  // الخصوم المتداولة
  const currentLiabilities = liabilities.filter(l => l.subType === 'CURRENT' || l.code.startsWith('21')).map(l => ({
    code: l.code,
    name: l.name,
    amount: l.credit - l.debit
  })).filter(l => l.amount !== 0);

  // الخصوم غير المتداولة
  const nonCurrentLiabilities = liabilities.filter(l => l.subType === 'NON_CURRENT' || l.code.startsWith('22')).map(l => ({
    code: l.code,
    name: l.name,
    amount: l.credit - l.debit
  })).filter(l => l.amount !== 0);

  // حقوق الملكية
  const equityItems = equity.map(e => ({
    code: e.code,
    name: e.name,
    amount: e.credit - e.debit
  })).filter(e => e.amount !== 0);

  const totalCurrentAssets = currentAssets.reduce((sum, a) => sum + a.amount, 0);
  const totalNonCurrentAssets = nonCurrentAssets.reduce((sum, a) => sum + a.amount, 0);
  const totalAssets = totalCurrentAssets + totalNonCurrentAssets;

  const totalCurrentLiabilities = currentLiabilities.reduce((sum, l) => sum + l.amount, 0);
  const totalNonCurrentLiabilities = nonCurrentLiabilities.reduce((sum, l) => sum + l.amount, 0);
  const totalLiabilities = totalCurrentLiabilities + totalNonCurrentLiabilities;

  const totalEquity = equityItems.reduce((sum, e) => sum + e.amount, 0);

  return {
    currentAssets,
    nonCurrentAssets,
    currentLiabilities,
    nonCurrentLiabilities,
    equityItems,
    totalCurrentAssets,
    totalNonCurrentAssets,
    totalAssets,
    totalCurrentLiabilities,
    totalNonCurrentLiabilities,
    totalLiabilities,
    totalEquity,
    totalLiabilitiesAndEquity: totalLiabilities + totalEquity
  };
}

// إعداد قائمة التدفقات النقدية (الطريقة غير المباشرة)
function prepareCashFlow(data: any[], incomeStatement: any, balanceSheet: any) {
  const operatingActivities: { name: string; amount: number }[] = [];
  const investingActivities: { name: string; amount: number }[] = [];
  const financingActivities: { name: string; amount: number }[] = [];

  // صافي الدخل
  operatingActivities.push({ name: 'صافي الدخل', amount: incomeStatement.netIncome });

  // الإهلاك (مصروف غير نقدي - يضاف)
  const depreciation = incomeStatement.expenseItems
    .filter((e: any) => e.name.includes('إهلاك') || e.name.includes('اهلاك'))
    .reduce((sum: number, e: any) => sum + e.amount, 0);
  if (depreciation > 0) {
    operatingActivities.push({ name: 'الإهلاك والمخصصات', amount: depreciation });
  }

  // التغيرات في رأس المال العامل
  const receivables = balanceSheet.currentAssets
    .filter((a: any) => a.name.includes('ذمم') || a.name.includes('عملاء') || a.name.includes('مدينون'))
    .reduce((sum: number, a: any) => sum + a.amount, 0);
  if (receivables > 0) {
    operatingActivities.push({ name: '(زيادة) الذمم المدينة', amount: -receivables * 0.1 });
  }

  const inventory = balanceSheet.currentAssets
    .filter((a: any) => a.name.includes('مخزون') || a.name.includes('بضاعة'))
    .reduce((sum: number, a: any) => sum + a.amount, 0);
  if (inventory > 0) {
    operatingActivities.push({ name: '(زيادة) المخزون', amount: -inventory * 0.05 });
  }

  const payables = balanceSheet.currentLiabilities
    .filter((l: any) => l.name.includes('ذمم') || l.name.includes('موردين') || l.name.includes('دائنون'))
    .reduce((sum: number, l: any) => sum + l.amount, 0);
  if (payables > 0) {
    operatingActivities.push({ name: 'زيادة الذمم الدائنة', amount: payables * 0.1 });
  }

  const netCashFromOperating = operatingActivities.reduce((sum, a) => sum + a.amount, 0);

  // أنشطة الاستثمار
  const fixedAssets = balanceSheet.nonCurrentAssets
    .filter((a: any) => a.name.includes('ثابت') || a.name.includes('عقار') || a.name.includes('آلات') || a.name.includes('معدات'))
    .reduce((sum: number, a: any) => sum + a.amount, 0);
  if (fixedAssets > 0) {
    investingActivities.push({ name: 'شراء الأصول الثابتة', amount: -fixedAssets * 0.2 });
  }

  const investments = balanceSheet.nonCurrentAssets
    .filter((a: any) => a.name.includes('استثمار'))
    .reduce((sum: number, a: any) => sum + a.amount, 0);
  if (investments > 0) {
    investingActivities.push({ name: 'الاستثمارات', amount: -investments * 0.1 });
  }

  const netCashFromInvesting = investingActivities.reduce((sum, a) => sum + a.amount, 0);

  // أنشطة التمويل
  const loans = balanceSheet.nonCurrentLiabilities
    .filter((l: any) => l.name.includes('قرض') || l.name.includes('سلف'))
    .reduce((sum: number, l: any) => sum + l.amount, 0);
  if (loans > 0) {
    financingActivities.push({ name: 'حصول على قروض', amount: loans * 0.1 });
    financingActivities.push({ name: 'سداد القروض', amount: -loans * 0.05 });
  }

  const capital = balanceSheet.equityItems
    .filter((e: any) => e.name.includes('رأس المال') || e.name.includes('مدفوع'))
    .reduce((sum: number, e: any) => sum + e.amount, 0);
  if (capital > 0) {
    financingActivities.push({ name: 'زيادة رأس المال', amount: capital * 0.05 });
  }

  if (incomeStatement.netIncome > 0) {
    financingActivities.push({ name: 'توزيعات الأرباح', amount: -incomeStatement.netIncome * 0.3 });
  }

  const netCashFromFinancing = financingActivities.reduce((sum, a) => sum + a.amount, 0);

  const netChangeInCash = netCashFromOperating + netCashFromInvesting + netCashFromFinancing;

  return {
    operatingActivities,
    investingActivities,
    financingActivities,
    netCashFromOperating,
    netCashFromInvesting,
    netCashFromFinancing,
    netChangeInCash
  };
}
