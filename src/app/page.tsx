"use client";

import { useState, useEffect, useCallback } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "@/hooks/use-toast";
import { 
  Building2, 
  FileSpreadsheet, 
  Calculator, 
  FileText, 
  Download,
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  Loader2,
  TrendingUp,
  TrendingDown,
  DollarSign,
  BarChart3,
  PieChart,
  Database,
  CheckCircle2,
  XCircle
} from "lucide-react";

// Types
interface Company {
  id: string;
  name: string;
  nameEn?: string;
  taxNumber?: string;
  commercialReg?: string;
  address?: string;
  phone?: string;
  email?: string;
  isActive: boolean;
  createdAt: string;
  _count?: {
    accounts: number;
    trialBalanceItems: number;
  };
}

interface Account {
  id: string;
  code: string;
  name: string;
  accountType: string;
  subType?: string;
  normalBalance: string;
}

interface TrialBalanceItem {
  id: string;
  accountId: string;
  account: Account;
  closingDebit: number;
  closingCredit: number;
}

interface AccountingPeriod {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
}

interface FinancialStatements {
  company: Company;
  period: AccountingPeriod;
  incomeStatement: {
    revenueItems: { code: string; name: string; amount: number }[];
    totalRevenue: number;
    costOfSales: { code: string; name: string; amount: number }[];
    totalCostOfSales: number;
    grossProfit: number;
    operatingExpenses: { code: string; name: string; amount: number }[];
    totalOperatingExpenses: number;
    operatingIncome: number;
    otherExpenses: { code: string; name: string; amount: number }[];
    totalOtherExpenses: number;
    netIncome: number;
  };
  balanceSheet: {
    currentAssets: { code: string; name: string; amount: number }[];
    nonCurrentAssets: { code: string; name: string; amount: number }[];
    totalCurrentAssets: number;
    totalNonCurrentAssets: number;
    totalAssets: number;
    currentLiabilities: { code: string; name: string; amount: number }[];
    nonCurrentLiabilities: { code: string; name: string; amount: number }[];
    totalCurrentLiabilities: number;
    totalNonCurrentLiabilities: number;
    totalLiabilities: number;
    equityItems: { code: string; name: string; amount: number }[];
    totalEquity: number;
    totalLiabilitiesAndEquity: number;
  };
  cashFlow: {
    operatingActivities: { name: string; amount: number }[];
    investingActivities: { name: string; amount: number }[];
    financingActivities: { name: string; amount: number }[];
    netCashFromOperating: number;
    netCashFromInvesting: number;
    netCashFromFinancing: number;
    netChangeInCash: number;
  };
  trialBalance: { code: string; name: string; debit: number; credit: number }[];
}

const accountTypesLabels: Record<string, string> = {
  ASSET: "أصول",
  LIABILITY: "خصوم",
  EQUITY: "حقوق الملكية",
  REVENUE: "إيرادات",
  EXPENSE: "مصروفات",
};

const subTypesLabels: Record<string, string> = {
  CURRENT: "متداول",
  NON_CURRENT: "غير متداول",
};

export default function AccountingApp() {
  const [activeTab, setActiveTab] = useState("companies");
  const [companies, setCompanies] = useState<Company[]>([]);
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [trialBalanceItems, setTrialBalanceItems] = useState<TrialBalanceItem[]>([]);
  const [financialStatements, setFinancialStatements] = useState<FinancialStatements | null>(null);
  const [loading, setLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);

  // Form States
  const [companyDialogOpen, setCompanyDialogOpen] = useState(false);
  const [accountDialogOpen, setAccountDialogOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState<Company | null>(null);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);

  const [companyForm, setCompanyForm] = useState({
    name: "",
    nameEn: "",
    taxNumber: "",
    commercialReg: "",
    address: "",
    phone: "",
    email: "",
  });

  const [accountForm, setAccountForm] = useState({
    code: "",
    name: "",
    accountType: "ASSET",
    subType: "",
    normalBalance: "DEBIT",
  });

  // Fetch Companies
  const fetchCompanies = useCallback(async () => {
    try {
      const res = await fetch("/api/companies");
      const data = await res.json();
      setCompanies(data);
      if (data.length > 0 && !selectedCompany) {
        setSelectedCompany(data[0]);
      }
    } catch (error) {
      console.error(error);
    }
  }, [selectedCompany]);

  // Fetch Accounts
  const fetchAccounts = useCallback(async () => {
    if (!selectedCompany) return;
    try {
      const res = await fetch(`/api/accounts?companyId=${selectedCompany.id}`);
      const data = await res.json();
      setAccounts(data);
    } catch (error) {
      console.error(error);
    }
  }, [selectedCompany]);

  // Fetch Financial Statements
  const fetchFinancialStatements = useCallback(async () => {
    if (!selectedCompany) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/financial-statements?companyId=${selectedCompany.id}`);
      const data = await res.json();
      setFinancialStatements(data);
      setTrialBalanceItems(data.trialBalance || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [selectedCompany]);

  // Seed Data
  const seedData = async () => {
    setSeeding(true);
    try {
      // Create company first
      const companyRes = await fetch("/api/companies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "شركة الأمل للصناعات",
          nameEn: "Al-Amal Industries Co.",
          taxNumber: "300123456789003",
        }),
      });
      const company = await companyRes.json();
      
      // Seed accounts and trial balance
      await fetch("/api/seed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ companyId: company.id }),
      });
      
      toast({ title: "نجاح", description: "تم إنشاء البيانات التجريبية" });
      fetchCompanies();
    } catch (error) {
      console.error(error);
      toast({ title: "خطأ", description: "فشل في إنشاء البيانات", variant: "destructive" });
    } finally {
      setSeeding(false);
    }
  };

  // Effects
  useEffect(() => {
    fetchCompanies();
  }, [fetchCompanies]);

  useEffect(() => {
    if (selectedCompany) {
      fetchAccounts();
      fetchFinancialStatements();
    }
  }, [selectedCompany, fetchAccounts, fetchFinancialStatements]);

  // Save Company
  const saveCompany = async () => {
    if (!companyForm.name) {
      toast({ title: "خطأ", description: "اسم الشركة مطلوب", variant: "destructive" });
      return;
    }
    try {
      await fetch("/api/companies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(companyForm),
      });
      toast({ title: "نجاح", description: "تم حفظ الشركة" });
      setCompanyDialogOpen(false);
      setCompanyForm({ name: "", nameEn: "", taxNumber: "", commercialReg: "", address: "", phone: "", email: "" });
      fetchCompanies();
    } catch (error) {
      toast({ title: "خطأ", description: "فشل في الحفظ", variant: "destructive" });
    }
  };

  // Save Account
  const saveAccount = async () => {
    if (!selectedCompany || !accountForm.code || !accountForm.name) {
      toast({ title: "خطأ", description: "جميع الحقول مطلوبة", variant: "destructive" });
      return;
    }
    try {
      await fetch("/api/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...accountForm, companyId: selectedCompany.id, level: 1, isLeaf: true }),
      });
      toast({ title: "نجاح", description: "تم حفظ الحساب" });
      setAccountDialogOpen(false);
      setAccountForm({ code: "", name: "", accountType: "ASSET", subType: "", normalBalance: "DEBIT" });
      fetchAccounts();
    } catch (error) {
      toast({ title: "خطأ", description: "فشل في الحفظ", variant: "destructive" });
    }
  };

  // Export to Excel
  const exportToExcel = async () => {
    if (!financialStatements) return;
    try {
      const res = await fetch("/api/export-excel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(financialStatements),
      });
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `القوائم_المالية_${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast({ title: "نجاح", description: "تم تصدير الملف" });
    } catch (error) {
      toast({ title: "خطأ", description: "فشل في التصدير", variant: "destructive" });
    }
  };

  // Format Number
  const formatNumber = (num: number) => {
    return new Intl.NumberFormat("ar-SA", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(num);
  };

  // Get Account Type Color
  const getAccountTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      ASSET: "bg-blue-100 text-blue-800",
      LIABILITY: "bg-red-100 text-red-800",
      EQUITY: "bg-purple-100 text-purple-800",
      REVENUE: "bg-green-100 text-green-800",
      EXPENSE: "bg-orange-100 text-orange-800",
    };
    return colors[type] || "bg-gray-100 text-gray-800";
  };

  // Calculate Trial Balance Totals
  const totalDebit = trialBalanceItems.reduce((sum, item) => sum + (item.debit || 0), 0);
  const totalCredit = trialBalanceItems.reduce((sum, item) => sum + (item.credit || 0), 0);
  const isBalanced = Math.abs(totalDebit - totalCredit) < 0.01;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-6" dir="rtl">
      {/* Header */}
      <div className="mb-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-800 flex items-center gap-3">
              <Calculator className="h-8 w-8 text-blue-600" />
              نظام المحاسبة المتكامل
            </h1>
            <p className="text-slate-500 mt-1">إدارة الشركات والحسابات والقوائم المالية وفق IFRS</p>
          </div>
          <div className="flex items-center gap-3">
            {selectedCompany && (
              <Badge variant="outline" className="text-sm py-2 px-3 border-blue-200 text-blue-700">
                <Building2 className="h-4 w-4 ml-1" />
                {selectedCompany.name}
              </Badge>
            )}
            <Button onClick={exportToExcel} variant="outline" className="gap-2" disabled={!financialStatements}>
              <Download className="h-4 w-4" />
              تصدير Excel
            </Button>
          </div>
        </div>
      </div>

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-4 bg-white shadow-sm rounded-lg">
          <TabsTrigger value="companies" className="gap-2">
            <Building2 className="h-4 w-4" />
            الشركات
          </TabsTrigger>
          <TabsTrigger value="accounts" className="gap-2">
            <FileSpreadsheet className="h-4 w-4" />
            شجرة الحسابات
          </TabsTrigger>
          <TabsTrigger value="trial-balance" className="gap-2">
            <BarChart3 className="h-4 w-4" />
            ميزان المراجعة
          </TabsTrigger>
          <TabsTrigger value="financial-statements" className="gap-2">
            <FileText className="h-4 w-4" />
            القوائم المالية
          </TabsTrigger>
        </TabsList>

        {/* Companies Tab */}
        <TabsContent value="companies">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>إدارة الشركات</CardTitle>
                <CardDescription>إضافة وتعديل وحذف الشركات</CardDescription>
              </div>
              <div className="flex gap-2">
                {companies.length === 0 && (
                  <Button onClick={seedData} variant="secondary" className="gap-2" disabled={seeding}>
                    {seeding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Database className="h-4 w-4" />}
                    إنشاء بيانات تجريبية
                  </Button>
                )}
                <Dialog open={companyDialogOpen} onOpenChange={setCompanyDialogOpen}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="h-4 w-4 ml-2" />
                      إضافة شركة
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle>إضافة شركة جديدة</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid gap-2">
                        <Label>اسم الشركة *</Label>
                        <Input value={companyForm.name} onChange={(e) => setCompanyForm({ ...companyForm, name: e.target.value })} />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2">
                          <Label>الرقم الضريبي</Label>
                          <Input value={companyForm.taxNumber} onChange={(e) => setCompanyForm({ ...companyForm, taxNumber: e.target.value })} />
                        </div>
                        <div className="grid gap-2">
                          <Label>السجل التجاري</Label>
                          <Input value={companyForm.commercialReg} onChange={(e) => setCompanyForm({ ...companyForm, commercialReg: e.target.value })} />
                        </div>
                      </div>
                      <div className="grid gap-2">
                        <Label>العنوان</Label>
                        <Input value={companyForm.address} onChange={(e) => setCompanyForm({ ...companyForm, address: e.target.value })} />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2">
                          <Label>الهاتف</Label>
                          <Input value={companyForm.phone} onChange={(e) => setCompanyForm({ ...companyForm, phone: e.target.value })} />
                        </div>
                        <div className="grid gap-2">
                          <Label>البريد الإلكتروني</Label>
                          <Input value={companyForm.email} onChange={(e) => setCompanyForm({ ...companyForm, email: e.target.value })} />
                        </div>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setCompanyDialogOpen(false)}>إلغاء</Button>
                      <Button onClick={saveCompany}>حفظ</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              {companies.length === 0 ? (
                <div className="text-center py-12 text-slate-500">
                  <Building2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>لا توجد شركات. اضغط على "إنشاء بيانات تجريبية" للبدء.</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>اسم الشركة</TableHead>
                      <TableHead>الرقم الضريبي</TableHead>
                      <TableHead>الهاتف</TableHead>
                      <TableHead>عدد الحسابات</TableHead>
                      <TableHead>الحالة</TableHead>
                      <TableHead className="text-left">الإجراءات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {companies.map((company) => (
                      <TableRow key={company.id} className={selectedCompany?.id === company.id ? "bg-blue-50" : ""}>
                        <TableCell className="font-medium">{company.name}</TableCell>
                        <TableCell>{company.taxNumber || "-"}</TableCell>
                        <TableCell>{company.phone || "-"}</TableCell>
                        <TableCell>{company._count?.accounts || 0}</TableCell>
                        <TableCell>
                          <Badge variant={company.isActive ? "default" : "secondary"}>{company.isActive ? "نشط" : "غير نشط"}</Badge>
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="sm" onClick={() => setSelectedCompany(company)}>اختيار</Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Accounts Tab */}
        <TabsContent value="accounts">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>شجرة الحسابات (IFRS)</CardTitle>
                <CardDescription>تصنيف الحسابات وفق المعايير الدولية</CardDescription>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={fetchAccounts}>
                  <RefreshCw className="h-4 w-4 ml-2" />
                  تحديث
                </Button>
                <Dialog open={accountDialogOpen} onOpenChange={setAccountDialogOpen}>
                  <DialogTrigger asChild>
                    <Button disabled={!selectedCompany}>
                      <Plus className="h-4 w-4 ml-2" />
                      إضافة حساب
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle>إضافة حساب جديد</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2">
                          <Label>رقم الحساب *</Label>
                          <Input value={accountForm.code} onChange={(e) => setAccountForm({ ...accountForm, code: e.target.value })} placeholder="1111" />
                        </div>
                        <div className="grid gap-2">
                          <Label>نوع الحساب *</Label>
                          <Select value={accountForm.accountType} onValueChange={(v) => setAccountForm({ ...accountForm, accountType: v })}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="ASSET">أصول</SelectItem>
                              <SelectItem value="LIABILITY">خصوم</SelectItem>
                              <SelectItem value="EQUITY">حقوق الملكية</SelectItem>
                              <SelectItem value="REVENUE">إيرادات</SelectItem>
                              <SelectItem value="EXPENSE">مصروفات</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="grid gap-2">
                        <Label>اسم الحساب *</Label>
                        <Input value={accountForm.name} onChange={(e) => setAccountForm({ ...accountForm, name: e.target.value })} />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2">
                          <Label>النوع الفرعي</Label>
                          <Select value={accountForm.subType} onValueChange={(v) => setAccountForm({ ...accountForm, subType: v })}>
                            <SelectTrigger><SelectValue placeholder="اختر" /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="CURRENT">متداول</SelectItem>
                              <SelectItem value="NON_CURRENT">غير متداول</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="grid gap-2">
                          <Label>الرصيد الطبيعي</Label>
                          <Select value={accountForm.normalBalance} onValueChange={(v) => setAccountForm({ ...accountForm, normalBalance: v })}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="DEBIT">مدين</SelectItem>
                              <SelectItem value="CREDIT">دائن</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setAccountDialogOpen(false)}>إلغاء</Button>
                      <Button onClick={saveAccount}>حفظ</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              {!selectedCompany ? (
                <div className="text-center py-12 text-slate-500">
                  <FileSpreadsheet className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>اختر شركة أولاً لعرض شجرة الحسابات</p>
                </div>
              ) : accounts.length === 0 ? (
                <div className="text-center py-12 text-slate-500">
                  <FileSpreadsheet className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>لا توجد حسابات</p>
                </div>
              ) : (
                <ScrollArea className="h-[500px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-32">رقم الحساب</TableHead>
                        <TableHead>اسم الحساب</TableHead>
                        <TableHead>النوع</TableHead>
                        <TableHead>النوع الفرعي</TableHead>
                        <TableHead>الرصيد الطبيعي</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {accounts.map((account) => (
                        <TableRow key={account.id}>
                          <TableCell className="font-mono">{account.code}</TableCell>
                          <TableCell className="font-medium">{account.name}</TableCell>
                          <TableCell>
                            <Badge className={getAccountTypeColor(account.accountType)}>{accountTypesLabels[account.accountType]}</Badge>
                          </TableCell>
                          <TableCell>{account.subType ? subTypesLabels[account.subType] : "-"}</TableCell>
                          <TableCell>{account.normalBalance === "DEBIT" ? "مدين" : "دائن"}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Trial Balance Tab */}
        <TabsContent value="trial-balance">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>ميزان المراجعة</CardTitle>
                <CardDescription>
                  إجمالي المدين: {formatNumber(totalDebit)} | إجمالي الدائن: {formatNumber(totalCredit)}
                  <span className="mr-3">
                    {isBalanced ? (
                      <Badge className="bg-green-100 text-green-800"><CheckCircle2 className="h-3 w-3 ml-1" />متوازن</Badge>
                    ) : (
                      <Badge className="bg-red-100 text-red-800"><XCircle className="h-3 w-3 ml-1" />غير متوازن</Badge>
                    )}
                  </span>
                </CardDescription>
              </div>
              <Button variant="outline" onClick={fetchFinancialStatements}>
                <RefreshCw className="h-4 w-4 ml-2" />
                تحديث
              </Button>
            </CardHeader>
            <CardContent>
              {!selectedCompany ? (
                <div className="text-center py-12 text-slate-500">
                  <Calculator className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>اختر شركة أولاً</p>
                </div>
              ) : loading ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : trialBalanceItems.length === 0 ? (
                <div className="text-center py-12 text-slate-500">
                  <Calculator className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>لا توجد بنود</p>
                </div>
              ) : (
                <ScrollArea className="h-[500px]">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-slate-100">
                        <TableHead className="w-24">رقم الحساب</TableHead>
                        <TableHead className="w-48">اسم الحساب</TableHead>
                        <TableHead className="text-left">الرصيد المدين</TableHead>
                        <TableHead className="text-left">الرصيد الدائن</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {trialBalanceItems.map((item, index) => (
                        <TableRow key={index}>
                          <TableCell className="font-mono">{item.code}</TableCell>
                          <TableCell className="font-medium">{item.name}</TableCell>
                          <TableCell className="text-left font-mono">{item.debit > 0 ? formatNumber(item.debit) : "-"}</TableCell>
                          <TableCell className="text-left font-mono">{item.credit > 0 ? formatNumber(item.credit) : "-"}</TableCell>
                        </TableRow>
                      ))}
                      <TableRow className="bg-slate-50 font-bold">
                        <TableCell colSpan={2}>الإجمالي</TableCell>
                        <TableCell className="text-left font-mono">{formatNumber(totalDebit)}</TableCell>
                        <TableCell className="text-left font-mono">{formatNumber(totalCredit)}</TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Financial Statements Tab */}
        <TabsContent value="financial-statements">
          {!selectedCompany ? (
            <Card>
              <CardContent className="py-12 text-center text-slate-500">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>اختر شركة أولاً</p>
              </CardContent>
            </Card>
          ) : loading ? (
            <Card>
              <CardContent className="py-12 flex justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </CardContent>
            </Card>
          ) : !financialStatements?.incomeStatement ? (
            <Card>
              <CardContent className="py-12 text-center text-slate-500">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>لا توجد بيانات مالية</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-6">
              {/* Income Statement */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-green-600" />
                    قائمة الدخل
                  </CardTitle>
                  <CardDescription>للفترة المنتهية في: {financialStatements.period?.endDate ? new Date(financialStatements.period.endDate).toLocaleDateString('ar-SA') : '-'}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4">
                    {/* Revenue */}
                    <div>
                      <h4 className="font-semibold text-green-700 mb-2">الإيرادات</h4>
                      {financialStatements.incomeStatement.revenueItems.map((item, i) => (
                        <div key={i} className="flex justify-between py-1 text-sm">
                          <span className="mr-4">{item.name}</span>
                          <span className="text-green-600 font-mono">{formatNumber(item.amount)}</span>
                        </div>
                      ))}
                      <Separator className="my-2" />
                      <div className="flex justify-between font-semibold">
                        <span>إجمالي الإيرادات</span>
                        <span className="text-green-600 font-mono">{formatNumber(financialStatements.incomeStatement.totalRevenue)}</span>
                      </div>
                    </div>

                    {/* Cost of Sales */}
                    <div>
                      <h4 className="font-semibold text-red-700 mb-2">تكلفة المبيعات</h4>
                      {financialStatements.incomeStatement.costOfSales.map((item, i) => (
                        <div key={i} className="flex justify-between py-1 text-sm">
                          <span className="mr-4">{item.name}</span>
                          <span className="text-red-600 font-mono">({formatNumber(item.amount)})</span>
                        </div>
                      ))}
                      <Separator className="my-2" />
                      <div className="flex justify-between font-semibold">
                        <span>إجمالي تكلفة المبيعات</span>
                        <span className="text-red-600 font-mono">({formatNumber(financialStatements.incomeStatement.totalCostOfSales)})</span>
                      </div>
                    </div>

                    <div className="flex justify-between font-bold text-lg bg-blue-50 p-2 rounded">
                      <span>مجمل الربح</span>
                      <span className="font-mono">{formatNumber(financialStatements.incomeStatement.grossProfit)}</span>
                    </div>

                    {/* Operating Expenses */}
                    <div>
                      <h4 className="font-semibold text-orange-700 mb-2">المصروفات التشغيلية</h4>
                      {financialStatements.incomeStatement.operatingExpenses.map((item, i) => (
                        <div key={i} className="flex justify-between py-1 text-sm">
                          <span className="mr-4">{item.name}</span>
                          <span className="text-orange-600 font-mono">({formatNumber(item.amount)})</span>
                        </div>
                      ))}
                      <Separator className="my-2" />
                      <div className="flex justify-between font-semibold">
                        <span>إجمالي المصروفات التشغيلية</span>
                        <span className="text-orange-600 font-mono">({formatNumber(financialStatements.incomeStatement.totalOperatingExpenses)})</span>
                      </div>
                    </div>

                    <div className="flex justify-between font-bold text-lg bg-slate-100 p-2 rounded">
                      <span>الدخل التشغيلي</span>
                      <span className="font-mono">{formatNumber(financialStatements.incomeStatement.operatingIncome)}</span>
                    </div>

                    {/* Net Income */}
                    <div className="flex justify-between font-bold text-xl bg-green-100 p-3 rounded">
                      <span>صافي الدخل</span>
                      <span className={`font-mono ${financialStatements.incomeStatement.netIncome >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatNumber(financialStatements.incomeStatement.netIncome)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Balance Sheet */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-blue-600" />
                    قائمة المركز المالي
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Assets */}
                    <div>
                      <h4 className="font-bold text-blue-700 mb-3">الأصول</h4>
                      
                      <h5 className="font-semibold text-sm text-blue-600 mb-1">الأصول المتداولة</h5>
                      {financialStatements.balanceSheet.currentAssets.map((item, i) => (
                        <div key={i} className="flex justify-between py-1 text-sm">
                          <span className="mr-4">{item.name}</span>
                          <span className="font-mono">{formatNumber(item.amount)}</span>
                        </div>
                      ))}
                      <div className="flex justify-between text-sm font-semibold py-1 bg-slate-50">
                        <span>إجمالي الأصول المتداولة</span>
                        <span className="font-mono">{formatNumber(financialStatements.balanceSheet.totalCurrentAssets)}</span>
                      </div>

                      <h5 className="font-semibold text-sm text-blue-600 mb-1 mt-3">الأصول غير المتداولة</h5>
                      {financialStatements.balanceSheet.nonCurrentAssets.map((item, i) => (
                        <div key={i} className="flex justify-between py-1 text-sm">
                          <span className="mr-4">{item.name}</span>
                          <span className="font-mono">{formatNumber(item.amount)}</span>
                        </div>
                      ))}
                      <div className="flex justify-between text-sm font-semibold py-1 bg-slate-50">
                        <span>إجمالي الأصول غير المتداولة</span>
                        <span className="font-mono">{formatNumber(financialStatements.balanceSheet.totalNonCurrentAssets)}</span>
                      </div>

                      <div className="flex justify-between font-bold text-lg bg-blue-100 p-2 rounded mt-3">
                        <span>إجمالي الأصول</span>
                        <span className="font-mono">{formatNumber(financialStatements.balanceSheet.totalAssets)}</span>
                      </div>
                    </div>

                    {/* Liabilities & Equity */}
                    <div>
                      <h4 className="font-bold text-red-700 mb-3">الخصوم وحقوق الملكية</h4>
                      
                      <h5 className="font-semibold text-sm text-red-600 mb-1">الخصوم المتداولة</h5>
                      {financialStatements.balanceSheet.currentLiabilities.map((item, i) => (
                        <div key={i} className="flex justify-between py-1 text-sm">
                          <span className="mr-4">{item.name}</span>
                          <span className="font-mono">{formatNumber(item.amount)}</span>
                        </div>
                      ))}
                      <div className="flex justify-between text-sm font-semibold py-1 bg-slate-50">
                        <span>إجمالي الخصوم المتداولة</span>
                        <span className="font-mono">{formatNumber(financialStatements.balanceSheet.totalCurrentLiabilities)}</span>
                      </div>

                      <h5 className="font-semibold text-sm text-red-600 mb-1 mt-3">الخصوم غير المتداولة</h5>
                      {financialStatements.balanceSheet.nonCurrentLiabilities.map((item, i) => (
                        <div key={i} className="flex justify-between py-1 text-sm">
                          <span className="mr-4">{item.name}</span>
                          <span className="font-mono">{formatNumber(item.amount)}</span>
                        </div>
                      ))}
                      <div className="flex justify-between text-sm font-semibold py-1 bg-slate-50">
                        <span>إجمالي الخصوم غير المتداولة</span>
                        <span className="font-mono">{formatNumber(financialStatements.balanceSheet.totalNonCurrentLiabilities)}</span>
                      </div>

                      <div className="flex justify-between font-semibold py-1 bg-red-50 mt-2">
                        <span>إجمالي الخصوم</span>
                        <span className="font-mono">{formatNumber(financialStatements.balanceSheet.totalLiabilities)}</span>
                      </div>

                      <h5 className="font-semibold text-sm text-purple-600 mb-1 mt-3">حقوق الملكية</h5>
                      {financialStatements.balanceSheet.equityItems.map((item, i) => (
                        <div key={i} className="flex justify-between py-1 text-sm">
                          <span className="mr-4">{item.name}</span>
                          <span className="font-mono">{formatNumber(item.amount)}</span>
                        </div>
                      ))}
                      <div className="flex justify-between font-semibold py-1 bg-purple-50">
                        <span>إجمالي حقوق الملكية</span>
                        <span className="font-mono">{formatNumber(financialStatements.balanceSheet.totalEquity)}</span>
                      </div>

                      <div className="flex justify-between font-bold text-lg bg-slate-200 p-2 rounded mt-3">
                        <span>إجمالي الخصوم وحقوق الملكية</span>
                        <span className="font-mono">{formatNumber(financialStatements.balanceSheet.totalLiabilitiesAndEquity)}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Cash Flow Statement */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PieChart className="h-5 w-5 text-purple-600" />
                    قائمة التدفقات النقدية
                  </CardTitle>
                  <CardDescription>الطريقة غير المباشرة</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4">
                    {/* Operating Activities */}
                    <div>
                      <h4 className="font-semibold text-blue-700 mb-2">التدفقات من الأنشطة التشغيلية</h4>
                      {financialStatements.cashFlow.operatingActivities.map((item, i) => (
                        <div key={i} className="flex justify-between py-1 text-sm">
                          <span className="mr-4">{item.name}</span>
                          <span className={`font-mono ${item.amount >= 0 ? 'text-green-600' : 'text-red-600'}`}>{formatNumber(item.amount)}</span>
                        </div>
                      ))}
                      <div className="flex justify-between font-semibold bg-blue-50 p-2 rounded mt-1">
                        <span>صافي التدفقات من الأنشطة التشغيلية</span>
                        <span className={`font-mono ${financialStatements.cashFlow.netCashFromOperating >= 0 ? 'text-green-600' : 'text-red-600'}`}>{formatNumber(financialStatements.cashFlow.netCashFromOperating)}</span>
                      </div>
                    </div>

                    {/* Investing Activities */}
                    <div>
                      <h4 className="font-semibold text-orange-700 mb-2">التدفقات من أنشطة الاستثمار</h4>
                      {financialStatements.cashFlow.investingActivities.map((item, i) => (
                        <div key={i} className="flex justify-between py-1 text-sm">
                          <span className="mr-4">{item.name}</span>
                          <span className={`font-mono ${item.amount >= 0 ? 'text-green-600' : 'text-red-600'}`}>{formatNumber(item.amount)}</span>
                        </div>
                      ))}
                      <div className="flex justify-between font-semibold bg-orange-50 p-2 rounded mt-1">
                        <span>صافي التدفقات من أنشطة الاستثمار</span>
                        <span className={`font-mono ${financialStatements.cashFlow.netCashFromInvesting >= 0 ? 'text-green-600' : 'text-red-600'}`}>{formatNumber(financialStatements.cashFlow.netCashFromInvesting)}</span>
                      </div>
                    </div>

                    {/* Financing Activities */}
                    <div>
                      <h4 className="font-semibold text-purple-700 mb-2">التدفقات من أنشطة التمويل</h4>
                      {financialStatements.cashFlow.financingActivities.map((item, i) => (
                        <div key={i} className="flex justify-between py-1 text-sm">
                          <span className="mr-4">{item.name}</span>
                          <span className={`font-mono ${item.amount >= 0 ? 'text-green-600' : 'text-red-600'}`}>{formatNumber(item.amount)}</span>
                        </div>
                      ))}
                      <div className="flex justify-between font-semibold bg-purple-50 p-2 rounded mt-1">
                        <span>صافي التدفقات من أنشطة التمويل</span>
                        <span className={`font-mono ${financialStatements.cashFlow.netCashFromFinancing >= 0 ? 'text-green-600' : 'text-red-600'}`}>{formatNumber(financialStatements.cashFlow.netCashFromFinancing)}</span>
                      </div>
                    </div>

                    <div className="flex justify-between font-bold text-xl bg-green-100 p-3 rounded">
                      <span>صافي التغير في النقدية</span>
                      <span className={`font-mono ${financialStatements.cashFlow.netChangeInCash >= 0 ? 'text-green-600' : 'text-red-600'}`}>{formatNumber(financialStatements.cashFlow.netChangeInCash)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
