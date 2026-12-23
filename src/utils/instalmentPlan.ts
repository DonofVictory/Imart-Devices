import type { Product } from '../types/product';
import { formatCurrency } from './currencyFormatter';
import { baseModelName } from './navMenus';

export type InstalmentFrequency = 'weekly' | 'monthly';

export type InstalmentTierId =
  | 'iphone-13-below'
  | 'iphone-14-16'
  | 'iphone-17'
  | 'iphone-18'
  | 'other';

export interface InstalmentTermOption {
  /** Number of weekly or monthly instalments. */
  count: number;
  /** Flat interest rate applied to the remaining balance (e.g. 0.12 = 12%). */
  interestRate: number;
  /** Human-readable duration label, e.g. "4 weeks" or "1 month". */
  label: string;
  /** Short pill label, e.g. "4 wks" or "1 mo". */
  shortLabel: string;
}

export interface InstalmentRule {
  tierId: InstalmentTierId;
  tierLabel: string;
  /** Percentage of cash price paid upfront (0.4 = 40%). */
  depositRate: number;
  frequency: InstalmentFrequency;
  terms: InstalmentTermOption[];
}

export interface InstalmentScheduleRow {
  number: number;
  label: string;
  amount: number;
}

export interface InstalmentBreakdown {
  cashPrice: number;
  rule: InstalmentRule;
  term: InstalmentTermOption;
  /** Upfront deposit rounded to the nearest naira. */
  depositAmount: number;
  /** Cash price minus deposit before interest. */
  principalBalance: number;
  /** Flat interest charged on the remaining balance. */
  interestAmount: number;
  /** Remaining balance plus interest. */
  totalBalanceWithInterest: number;
  /** Standard amount for each weekly/monthly payment. */
  installmentAmount: number;
  /** Final payment amount (absorbs any 1–2 naira rounding remainder). */
  finalInstallmentAmount: number;
  /** True when the final payment differs from the regular payment by rounding. */
  hasRoundingAdjustment: boolean;
  /** Total paid across deposit + balance + interest. */
  totalPayable: number;
  /** Per-period repayment schedule whose amounts sum strictly to totalBalanceWithInterest. */
  schedule: InstalmentScheduleRow[];
}

const WEEKLY_TERMS: InstalmentTermOption[] = [
  { count: 4, interestRate: 0.12, label: '4 weeks', shortLabel: '4 wks' },
  { count: 8, interestRate: 0.14, label: '8 weeks', shortLabel: '8 wks' },
  { count: 12, interestRate: 0.16, label: '12 weeks', shortLabel: '12 wks' },
];

const MONTHLY_TERMS: InstalmentTermOption[] = [
  { count: 1, interestRate: 0.12, label: '1 month', shortLabel: '1 mo' },
  { count: 2, interestRate: 0.14, label: '2 months', shortLabel: '2 mos' },
  { count: 3, interestRate: 0.16, label: '3 months', shortLabel: '3 mos' },
];

export const INSTALMENT_RULES: Record<InstalmentTierId, InstalmentRule> = {
  'iphone-13-below': {
    tierId: 'iphone-13-below',
    tierLabel: 'iPhone 13 series & below',
    depositRate: 0.4,
    frequency: 'weekly',
    terms: WEEKLY_TERMS,
  },
  'iphone-14-16': {
    tierId: 'iphone-14-16',
    tierLabel: 'iPhone 14–16 series',
    depositRate: 0.5,
    frequency: 'monthly',
    terms: MONTHLY_TERMS,
  },
  'iphone-17': {
    tierId: 'iphone-17',
    tierLabel: 'iPhone 17 series & Air',
    depositRate: 0.6,
    frequency: 'monthly',
    terms: MONTHLY_TERMS,
  },
  'iphone-18': {
    tierId: 'iphone-18',
    tierLabel: 'iPhone 18 series',
    depositRate: 0.7,
    frequency: 'monthly',
    terms: MONTHLY_TERMS,
  },
  other: {
    tierId: 'other',
    tierLabel: 'Other devices',
    depositRate: 0.5,
    frequency: 'monthly',
    terms: MONTHLY_TERMS,
  },
};

export const INSTALMENT_TIER_LIST: InstalmentRule[] = [
  INSTALMENT_RULES['iphone-13-below'],
  INSTALMENT_RULES['iphone-14-16'],
  INSTALMENT_RULES['iphone-17'],
  INSTALMENT_RULES['iphone-18'],
  INSTALMENT_RULES.other,
];

const firstNumber = (re: RegExp, text: string): number | null => {
  const match = text.match(re);
  return match ? Number(match[1]) : null;
};

/** Mirrors NAV_MENUS' iPhone generation mapping so Air, SE, X/XR/XS, and Open Box match consistently. */
export function getIphoneGeneration(name: string): number | null {
  const model = baseModelName(name).toLowerCase();
  if (!model.includes('iphone')) return null;
  if (/iphone\s+air\b/.test(model)) return 17;
  const se = firstNumber(/\bse\s*(\d)/, model);
  if (se !== null) return se === 3 ? 13 : 11;
  if (/iphone\s+x[rs]?\b/.test(model)) return 10;
  return firstNumber(/iphone\s+(\d+)/, model);
}

/** Determines the upfront %, frequency, and interest tiers for any catalog product. */
export function getInstalmentRule(
  product: Pick<Product, 'name' | 'category'>
): InstalmentRule {
  if (product.category === 'iphone' || /\biphone\b/i.test(product.name)) {
    const gen = getIphoneGeneration(product.name);
    if (gen !== null) {
      if (gen <= 13) return INSTALMENT_RULES['iphone-13-below'];
      if (gen <= 16) return INSTALMENT_RULES['iphone-14-16'];
      if (gen === 17) return INSTALMENT_RULES['iphone-17'];
      return INSTALMENT_RULES['iphone-18'];
    }
  }
  return INSTALMENT_RULES.other;
}

/** Converts a product/option price into a positive finite number, or null for TBD / invalid values. */
export function parseNumericPrice(value: number | string | undefined | null): number | null {
  if (typeof value === 'number') {
    return Number.isFinite(value) && value > 0 ? value : null;
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed || /^tbd$/i.test(trimmed)) return null;
    const parsed = Number(trimmed.replace(/[^0-9.]/g, ''));
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  }
  return null;
}

export function formatPercent(rate: number): string {
  return `${Math.round(rate * 100)}%`;
}

export function frequencyUnit(frequency: InstalmentFrequency): string {
  return frequency === 'weekly' ? 'week' : 'month';
}

export function frequencyLabel(frequency: InstalmentFrequency): string {
  return frequency === 'weekly' ? 'Weekly' : 'Monthly';
}

/**
 * Calculates the instalment breakdown using flat interest on the remaining balance:
 *   deposit   = round(cashPrice * depositRate)
 *   balance   = cashPrice - deposit
 *   interest  = round(balance * interestRate)
 *   totalBal  = balance + interest
 *   each      = round(totalBal / count)
 *   final     = totalBal - each * (count - 1)   (keeps schedule sum exact)
 */
export function calculateInstalmentPlan(
  cashPrice: number,
  rule: InstalmentRule,
  termIndex = 0
): InstalmentBreakdown | null {
  if (!Number.isFinite(cashPrice) || cashPrice <= 0) return null;

  const safeIndex = Math.min(Math.max(0, termIndex), rule.terms.length - 1);
  const term = rule.terms[safeIndex];
  const price = Math.round(cashPrice);

  const depositAmount = Math.round(price * rule.depositRate);
  const principalBalance = price - depositAmount;
  const interestAmount = Math.round(principalBalance * term.interestRate);
  const totalBalanceWithInterest = principalBalance + interestAmount;

  const installmentAmount = Math.round(totalBalanceWithInterest / term.count);
  const finalInstallmentAmount =
    totalBalanceWithInterest - installmentAmount * (term.count - 1);
  const hasRoundingAdjustment = finalInstallmentAmount !== installmentAmount;
  const totalPayable = depositAmount + totalBalanceWithInterest;

  const periodPrefix = rule.frequency === 'weekly' ? 'Week' : 'Month';
  const schedule: InstalmentScheduleRow[] = Array.from({ length: term.count }, (_, idx) => {
    const number = idx + 1;
    const isLast = number === term.count;
    return {
      number,
      label: `${periodPrefix} ${number}`,
      amount: isLast ? finalInstallmentAmount : installmentAmount,
    };
  });

  return {
    cashPrice: price,
    rule,
    term,
    depositAmount,
    principalBalance,
    interestAmount,
    totalBalanceWithInterest,
    installmentAmount,
    finalInstallmentAmount,
    hasRoundingAdjustment,
    totalPayable,
    schedule,
  };
}

/** Builds a ready-to-send WhatsApp message containing the exact chosen instalment plan. */
export function buildInstalmentWhatsAppMessage(params: {
  deviceName: string;
  storage?: string;
  simType?: string;
  condition?: string;
  breakdown: InstalmentBreakdown;
}): string {
  const { deviceName, storage, simType, condition, breakdown } = params;
  const { cashPrice, rule, term, depositAmount, principalBalance, interestAmount, totalBalanceWithInterest, installmentAmount, finalInstallmentAmount, hasRoundingAdjustment, totalPayable } = breakdown;
  const unit = frequencyUnit(rule.frequency);

  const lines = [
    'Hello iMart Devices, I would like to apply for an instalment plan:',
    '',
    `Device: ${deviceName}`,
    storage ? `Storage: ${storage}` : null,
    simType ? `SIM: ${simType}` : null,
    condition ? `Condition: ${condition}` : null,
    `Cash price: ${formatCurrency(cashPrice)}`,
    '',
    `Plan tier: ${rule.tierLabel}`,
    `Upfront deposit (${formatPercent(rule.depositRate)}): ${formatCurrency(depositAmount)}`,
    `Remaining balance: ${formatCurrency(principalBalance)}`,
    `Repayment: ${frequencyLabel(rule.frequency)} for ${term.label} (${formatPercent(term.interestRate)} interest)`,
    `Interest: ${formatCurrency(interestAmount)}`,
    `Total balance to spread: ${formatCurrency(totalBalanceWithInterest)}`,
    term.count === 1
      ? `Single ${unit} payment: ${formatCurrency(installmentAmount)}`
      : hasRoundingAdjustment
        ? `Per ${unit}: ${formatCurrency(installmentAmount)} (final ${unit}: ${formatCurrency(finalInstallmentAmount)})`
        : `Per ${unit}: ${formatCurrency(installmentAmount)}`,
    `Total payable: ${formatCurrency(totalPayable)}`,
    '',
    'Please let me know the requirements to get started.',
  ];

  return lines.filter((line): line is string => line !== null).join('\n');
}
