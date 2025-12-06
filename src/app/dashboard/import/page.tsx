'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { parseSms, SmsParseOutput } from '@/ai/flows/sms-parser-flow';
import { FileText, Loader2, Wand2 } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export default function ImportPage() {
  const [smsText, setSmsText] = useState('');
  const [parsedTransactions, setParsedTransactions] = useState<SmsParseOutput['transactions']>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleParseSms = async () => {
    if (!smsText.trim()) {
      toast({
        variant: 'destructive',
        title: 'No Text Provided',
        description: 'Please paste your SMS content into the text area.',
      });
      return;
    }

    setIsLoading(true);
    setParsedTransactions([]);

    try {
      const result = await parseSms({ smsText });
      if (result.transactions && result.transactions.length > 0) {
        setParsedTransactions(result.transactions);
        toast({
          title: 'Parsing Successful!',
          description: `Successfully extracted ${result.transactions.length} transaction(s).`,
        });
      } else {
        toast({
          variant: 'destructive',
          title: 'No Transactions Found',
          description: 'The AI could not find any parsable transactions in the provided text.',
        });
      }
    } catch (error) {
      console.error("Failed to parse SMS:", error);
      toast({
        variant: 'destructive',
        title: 'Parsing Failed',
        description: 'An error occurred while trying to parse the SMS content.',
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleAddTransactions = () => {
      toast({
          title: 'Feature Coming Soon!',
          description: 'Adding these transactions to your main list is not yet implemented.',
      })
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-2">
        <FileText className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-3xl font-headline font-bold">Import Transactions</h1>
          <p className="text-muted-foreground">
            Paste SMS from your bank to automatically extract and categorize transactions.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Paste SMS Content</CardTitle>
          <CardDescription>
            You can paste one or more SMS messages into the box below. The AI will do its best to find all the transactions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="e.g., 'Rs. 250.00 spent on your card ending 1234 at STARBUCKS on 2024-07-29...'"
            className="min-h-[150px] font-mono"
            value={smsText}
            onChange={(e) => setSmsText(e.target.value)}
            disabled={isLoading}
          />
          <Button onClick={handleParseSms} disabled={isLoading} className="mt-4">
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Wand2 className="mr-2 h-4 w-4" />
            )}
            Parse with AI
          </Button>
        </CardContent>
      </Card>

      {parsedTransactions.length > 0 && (
        <Card>
            <CardHeader>
                <CardTitle>Parsed Transactions</CardTitle>
                <CardDescription>Review the transactions found by the AI before adding them to your account.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Merchant</TableHead>
                                <TableHead>Category</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead className="text-right">Amount</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {parsedTransactions.map((t, index) => (
                                <TableRow key={index}>
                                    <TableCell className="font-medium">{t.merchant}</TableCell>
                                    <TableCell>{t.category}</TableCell>
                                    <TableCell>{t.date}</TableCell>
                                    <TableCell className="capitalize">{t.type}</TableCell>
                                    <TableCell className={`text-right font-semibold ${t.type === 'credit' ? 'text-green-600' : 'text-destructive'}`}>
                                        {t.type === 'credit' ? '+' : '-'}
                                        {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(t.amount)}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
                <Button onClick={handleAddTransactions} className="mt-4">
                    Add Transactions to My Account
                </Button>
            </CardContent>
        </Card>
      )}
    </div>
  );
}
