import type { GtpsCurrency, WalletBalancesMap, WalletCurrencyCode } from '../types/economy';

export const WL_PER_DL = 100;
export const DL_PER_BGL = 100;
export const BGL_PER_BLACK = 100;

export const WL_PER_BGL = WL_PER_DL * DL_PER_BGL; // 10,000
export const WL_PER_BLACK = WL_PER_BGL * BGL_PER_BLACK; // 1,000,000

const UNIT_IN_WL: Record<GtpsCurrency, number> = {
  WL: 1,
  DL: WL_PER_DL,
  BGL: WL_PER_BGL,
  BLACK: WL_PER_BLACK,
};

export function roundDecimals(value: number, decimals = 4): number {
  const factor = Math.pow(10, decimals);
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function gtpsCurrencyToWalletCode(cur: GtpsCurrency): WalletCurrencyCode {
  switch (cur) {
    case 'WL':
      return 'GTPS_WL';
    case 'DL':
      return 'GTPS_DL';
    case 'BGL':
      return 'GTPS_BGL';
    case 'BLACK':
      return 'GTPS_BLACK';
  }
}

export function convertGtpsUnits(
  amount: number,
  from: GtpsCurrency,
  to: GtpsCurrency
): number {
  if (!Number.isFinite(amount) || amount <= 0) return 0;
  if (from === to) return roundDecimals(amount, 6);
  const totalWl = amount * UNIT_IN_WL[from];
  return roundDecimals(totalWl / UNIT_IN_WL[to], 6);
}

export function walletBalancesToBgl(wallets: WalletBalancesMap): number {
  const wlBgl = (wallets.GTPS_WL || 0) / WL_PER_BGL;
  const dlBgl = (wallets.GTPS_DL || 0) / DL_PER_BGL;
  const bgl = wallets.GTPS_BGL || 0;
  const blackBgl = (wallets.GTPS_BLACK || 0) * BGL_PER_BLACK;
  return roundDecimals(wlBgl + dlBgl + bgl + blackBgl, 4);
}

export function walletBalancesToDl(wallets: WalletBalancesMap): number {
  return roundDecimals(walletBalancesToBgl(wallets) * DL_PER_BGL, 2);
}

export function gtpsLiquidValueIdr(
  wallets: WalletBalancesMap,
  bglRateIdr: number,
  blackRateIdr: number
): number {
  const nonBlackBgl =
    (wallets.GTPS_WL || 0) / WL_PER_BGL +
    (wallets.GTPS_DL || 0) / DL_PER_BGL +
    (wallets.GTPS_BGL || 0);
  const blackCount = wallets.GTPS_BLACK || 0;
  return Math.round(nonBlackBgl * bglRateIdr + blackCount * blackRateIdr);
}

export function formatIDR(amount: number, showPlus = false): string {
  const rounded = Math.round(Number.isFinite(amount) ? amount : 0);
  const absFormatted = new Intl.NumberFormat('id-ID').format(Math.abs(rounded));
  if (rounded < 0) return `-Rp ${absFormatted}`;
  if (rounded > 0 && showPlus) return `+Rp ${absFormatted}`;
  return `Rp ${absFormatted}`;
}

export function formatCompactIDR(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (abs >= 1_000_000_000) return `${sign}Rp ${(abs / 1_000_000_000).toFixed(2)}B`;
  if (abs >= 1_000_000) return `${sign}Rp ${(abs / 1_000_000).toFixed(2)}M`;
  if (abs >= 1_000) return `${sign}Rp ${(abs / 1_000).toFixed(0)}K`;
  return formatIDR(amount);
}

export function formatBglToReadableLocks(totalBgl: number): string {
  if (!Number.isFinite(totalBgl) || totalBgl <= 0) return '0 BGL';
  const totalDl = Math.round(totalBgl * DL_PER_BGL);
  const black = Math.floor(totalDl / 10000);
  const remAfterBlack = totalDl % 10000;
  const bgl = Math.floor(remAfterBlack / 100);
  const dl = remAfterBlack % 100;

  const parts: string[] = [];
  if (black > 0) parts.push(`${black} BLACK`);
  if (bgl > 0 || parts.length === 0) parts.push(`${bgl} BGL`);
  if (dl > 0) parts.push(`${dl} DL`);
  return parts.join(' • ');
}

export function formatBglNumber(val: number): string {
  return Number.isInteger(val) ? String(val) : roundDecimals(val, 2).toString();
}
