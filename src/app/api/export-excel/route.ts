import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    const { company, period, incomeStatement, balanceSheet, cashFlow, trialBalance } = data;

    let csvContent = '\uFEFF';
    
    csvContent += 'ميزان المراجعة\n';
    csvContent += (company?.name || 'الشركة') + '\n';
    csvContent += 'للفترة المنتهية في: ' + (period?.endDate ? new Date(period.endDate).toLocaleDateString('ar-SA') : '') + '\n\n';
    csvContent += 'رقم الحساب,اسم الحساب,الرصيد المدين,الرصيد الدائن\n';
    
    for (const item of (trialBalance || [])) {
      csvContent += item.code + ',' + item.name + ',' + (item.debit || 0) + ',' + (item.credit || 0) + '\n';
    }
    
    const totalDebit = (trialBalance || []).reduce((sum: number, i: any) => sum + (i.debit || 0), 0);
    const totalCredit = (trialBalance || []).reduce((sum: number, i: any) => sum + (i.credit || 0), 0);
    csvContent += ',الإجمالي,' + totalDebit + ',' + totalCredit + '\n\n';
    
    csvContent += '\n\nقائمة الدخل\n';
    csvContent += 'الإيرادات\n';
    for (const item of (incomeStatement?.revenueItems || [])) {
      csvContent += ',' + item.name + ',' + item.amount + '\n';
    }
    csvContent += ',إجمالي الإيرادات,' + (incomeStatement?.totalRevenue || 0) + '\n\n';
    
    csvContent += 'تكلفة المبيعات\n';
    for (const item of (incomeStatement?.costOfSales || [])) {
      csvContent += ',' + item.name + ',' + item.amount + '\n';
    }
    csvContent += ',إجمالي تكلفة المبيعات,' + (incomeStatement?.totalCostOfSales || 0) + '\n';
    csvContent += ',مجمل الربح,' + (incomeStatement?.grossProfit || 0) + '\n\n';
    
    csvContent += 'المصروفات التشغيلية\n';
    for (const item of (incomeStatement?.operatingExpenses || [])) {
      csvContent += ',' + item.name + ',' + item.amount + '\n';
    }
    csvContent += ',إجمالي المصروفات التشغيلية,' + (incomeStatement?.totalOperatingExpenses || 0) + '\n';
    csvContent += ',الدخل التشغيلي,' + (incomeStatement?.operatingIncome || 0) + '\n';
    csvContent += ',صافي الدخل,' + (incomeStatement?.netIncome || 0) + '\n\n';
    
    csvContent += '\n\nقائمة المركز المالي\n';
    csvContent += 'الأصول المتداولة\n';
    for (const item of (balanceSheet?.currentAssets || [])) {
      csvContent += ',' + item.name + ',' + item.amount + '\n';
    }
    csvContent += ',إجمالي الأصول المتداولة,' + (balanceSheet?.totalCurrentAssets || 0) + '\n\n';
    
    csvContent += 'الأصول غير المتداولة\n';
    for (const item of (balanceSheet?.nonCurrentAssets || [])) {
      csvContent += ',' + item.name + ',' + item.amount + '\n';
    }
    csvContent += ',إجمالي الأصول غير المتداولة,' + (balanceSheet?.totalNonCurrentAssets || 0) + '\n';
    csvContent += ',إجمالي الأصول,' + (balanceSheet?.totalAssets || 0) + '\n\n';
    
    csvContent += 'الخصوم المتداولة\n';
    for (const item of (balanceSheet?.currentLiabilities || [])) {
      csvContent += ',' + item.name + ',' + item.amount + '\n';
    }
    csvContent += ',إجمالي الخصوم المتداولة,' + (balanceSheet?.totalCurrentLiabilities || 0) + '\n\n';
    
    csvContent += 'الخصوم غير المتداولة\n';
    for (const item of (balanceSheet?.nonCurrentLiabilities || [])) {
      csvContent += ',' + item.name + ',' + item.amount + '\n';
    }
    csvContent += ',إجمالي الخصوم غير المتداولة,' + (balanceSheet?.totalNonCurrentLiabilities || 0) + '\n';
    csvContent += ',إجمالي الخصوم,' + (balanceSheet?.totalLiabilities || 0) + '\n\n';
    
    csvContent += 'حقوق الملكية\n';
    for (const item of (balanceSheet?.equityItems || [])) {
      csvContent += ',' + item.name + ',' + item.amount + '\n';
    }
    csvContent += ',إجمالي حقوق الملكية,' + (balanceSheet?.totalEquity || 0) + '\n';
    csvContent += ',إجمالي الخصوم وحقوق الملكية,' + (balanceSheet?.totalLiabilitiesAndEquity || 0) + '\n\n';
    
    csvContent += '\n\nقائمة التدفقات النقدية\n';
    csvContent += 'الأنشطة التشغيلية\n';
    for (const item of (cashFlow?.operatingActivities || [])) {
      csvContent += ',' + item.name + ',' + item.amount + '\n';
    }
    csvContent += ',صافي التدفقات من الأنشطة التشغيلية,' + (cashFlow?.netCashFromOperating || 0) + '\n\n';
    
    csvContent += 'أنشطة الاستثمار\n';
    for (const item of (cashFlow?.investingActivities || [])) {
      csvContent += ',' + item.name + ',' + item.amount + '\n';
    }
    csvContent += ',صافي التدفقات من أنشطة الاستثمار,' + (cashFlow?.netCashFromInvesting || 0) + '\n\n';
    
    csvContent += 'أنشطة التمويل\n';
    for (const item of (cashFlow?.financingActivities || [])) {
      csvContent += ',' + item.name + ',' + item.amount + '\n';
    }
    csvContent += ',صافي التدفقات من أنشطة التمويل,' + (cashFlow?.netCashFromFinancing || 0) + '\n';
    csvContent += ',صافي التغير في النقدية,' + (cashFlow?.netChangeInCash || 0) + '\n';

    return new NextResponse(csvContent, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="financial_statements_' + new Date().toISOString().split('T')[0] + '.csv"'
      }
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'خطأ في تصدير الملف' }, { status: 500 });
  }
}
