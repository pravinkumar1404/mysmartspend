import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { PlusCircle } from 'lucide-react';

const accounts = [
  {
    id: 'acc1',
    bankName: 'HDFC Bank',
    accountNumber: '**** **** **** 1234',
    type: 'Savings',
    balance: 150000,
  },
  {
    id: 'acc2',
    bankName: 'ICICI Bank',
    accountNumber: '**** **** **** 5678',
    type: 'Savings',
    balance: 75000,
  },
  {
    id: 'acc3',
    bankName: 'SBI Credit Card',
    accountNumber: '**** **** **** 9012',
    type: 'Credit',
    balance: -25000,
  },
];

export default function AccountsPage() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-headline font-bold">Accounts</h1>
          <p className="text-muted-foreground">
            Manage your linked bank accounts and cards.
          </p>
        </div>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" /> Link New Account
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Linked Accounts</CardTitle>
          <CardDescription>
            Your financial accounts are securely linked for automatic expense
            tracking.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {accounts.map((account, index) => (
              <div key={account.id}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">
                      {account.bankName} ({account.type})
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {account.accountNumber}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold">
                      {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(Math.abs(account.balance))}
                    </p>
                    <p
                      className={`text-sm ${
                        account.balance >= 0
                          ? 'text-green-600'
                          : 'text-destructive'
                      }`}
                    >
                      {account.balance >= 0 ? 'Available' : 'Due'}
                    </p>
                  </div>
                </div>
                {index < accounts.length - 1 && <Separator className="my-4" />}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="border-dashed">
        <CardContent className="p-6 flex flex-col items-center justify-center text-center">
            <PlusCircle className="h-8 w-8 text-muted-foreground mb-2" />
            <h3 className="text-lg font-medium">Link Another Account</h3>
            <p className="text-sm text-muted-foreground mb-4">Securely connect more accounts via SMS import.</p>
            <Button variant="outline">Start Import</Button>
        </CardContent>
      </Card>
    </div>
  );
}
