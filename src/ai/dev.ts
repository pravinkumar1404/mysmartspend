'use server';
import { config } from 'dotenv';
config();

import '@/ai/flows/fraud-detection-and-alerting.ts';
import '@/ai/flows/personalized-savings-suggestions.ts';
import '@/ai/flows/predict-future-spending.ts';
import '@/ai/flows/savings-goal-suggestions.ts';
import '@/ai/flows/sms-parser-flow.ts';
import '@/ai/flows/credit-card-optimization.ts';
import '@/ai/flows/investment-news-flow.ts';
import '@/ai/flows/loan-advisor-flow.ts';
import '@/ai/flows/evaluate-loans-flow.ts';
