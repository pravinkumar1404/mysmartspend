"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@/lib/utils"
import { IconSmartSpend } from "@/components/icons"
import { Badge } from "@/components/ui/badge"
import {
  LayoutDashboard,
  Wallet,
  Landmark,
  BarChart3,
  Sparkles,
  Settings,
  CreditCard,
  Target,
  FileText,
  Briefcase,
  IndianRupee,
  HandCoins,
  Scale,
  PiggyBank,
  CircleDollarSign,
  TrendingUp,
} from "lucide-react"

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/transactions", label: "Transactions", icon: Landmark },
  { href: "/dashboard/income", label: "Income", icon: CircleDollarSign },
  { href: "/dashboard/expenses", label: "Expenses", icon: IndianRupee },
  { href: "/dashboard/accounts", label: "Accounts", icon: CreditCard },
  { href: "/dashboard/loans", label: "Loans", icon: HandCoins },
  { href: "/dashboard/investments", label: "Investments", icon: Briefcase },
  { href: "/dashboard/budgets", label: "Budgets", icon: Wallet },
  { href: "/dashboard/goals", label: "Goals", icon: Target },
  { href: "/dashboard/reports", label: "Reports", icon: BarChart3 },
  { href: "/dashboard/savings", label: "Savings AI", icon: Sparkles },
  { href: "/dashboard/import", label: "Import", icon: FileText },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export function MainNav({
  className,
  isMobile = false,
  ...props
}: React.HTMLAttributes<HTMLElement> & { isMobile?: boolean }) {
  const pathname = usePathname();

  const navContent = (
    <>
      {navItems.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary",
            pathname === item.href && "bg-muted text-primary"
          )}
        >
          <item.icon className="h-4 w-4" />
          {item.label}
          {item.badge && (
            <Badge className="ml-auto flex h-6 w-6 shrink-0 items-center justify-center rounded-full">
              {item.badge}
            </Badge>
          )}
        </Link>
      ))}
    </>
  );

  if (isMobile) {
    return (
      <nav className="grid gap-2 text-lg font-medium">
        <Link
          href="#"
          className="flex items-center gap-2 text-lg font-semibold mb-4"
        >
          <IconSmartSpend className="h-6 w-6 text-primary" />
          <span className="sr-only">SmartSpend</span>
        </Link>
        {navContent}
      </nav>
    )
  }

  return (
    <nav className={cn("grid items-start text-sm font-medium", className)} {...props}>
      {navContent}
    </nav>
  )
}
