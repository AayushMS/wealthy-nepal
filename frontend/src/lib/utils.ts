import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Currency formatting
export function formatCurrency(amount: number, currency: string = 'NPR'): string {
  if (currency === 'NPR' || currency === 'रू') {
    return `रू ${amount.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }
  return amount.toLocaleString('en-US', {
    style: 'currency',
    currency: currency,
  });
}

// Date formatting
export function formatDate(date: string | Date, format: 'short' | 'long' = 'short'): string {
  const d = typeof date === 'string' ? new Date(date) : date;

  if (format === 'short') {
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

// Convert Gregorian date to approximate Bikram Sambat (simplified version)
// Note: This is a simplified conversion. For production, use a proper library
export function toBikramSambat(date: Date): string {
  const year = date.getFullYear() + 57;
  const month = date.getMonth() + 1;
  const day = date.getDate();

  const nepaliMonths = [
    'बैशाख', 'जेष्ठ', 'असार', 'साउन', 'भदौ', 'असोज',
    'कार्तिक', 'मंसिर', 'पुष', 'माघ', 'फाल्गुन', 'चैत'
  ];

  return `${nepaliMonths[month - 1]} ${day}, ${year}`;
}

// Get category icon and color
export function getCategoryIcon(category: string): string {
  const icons: Record<string, string> = {
    'Groceries': '🛒',
    'Transportation': '🚗',
    'Utilities': '⚡',
    'Mobile Recharge': '📱',
    'Internet': '🌐',
    'Education': '📚',
    'Healthcare': '🏥',
    'Entertainment': '🎬',
    'Dining Out': '🍽️',
    'Festivals/Ceremonies': '🎉',
    'Rent': '🏠',
    'Insurance': '🛡️',
    'Investments': '💰',
    'Shopping': '🛍️',
    'Other': '📦',
    'Salary': '💼',
    'Business': '🏢',
    'Freelance': '💻',
    'Rental Income': '🏘️',
    'Other Income': '💵',
  };

  return icons[category] || '📦';
}

export function getCategoryColor(category: string): string {
  const colors: Record<string, string> = {
    'Groceries': '#10b981',
    'Transportation': '#3b82f6',
    'Utilities': '#f59e0b',
    'Mobile Recharge': '#8b5cf6',
    'Internet': '#06b6d4',
    'Education': '#ec4899',
    'Healthcare': '#ef4444',
    'Entertainment': '#f97316',
    'Dining Out': '#14b8a6',
    'Festivals/Ceremonies': '#a855f7',
    'Rent': '#6366f1',
    'Insurance': '#84cc16',
    'Investments': '#22c55e',
    'Shopping': '#fb923c',
    'Other': '#64748b',
    'Salary': '#10b981',
    'Business': '#3b82f6',
    'Freelance': '#8b5cf6',
    'Rental Income': '#06b6d4',
    'Other Income': '#64748b',
  };

  return colors[category] || '#64748b';
}

// Payment method icons
export function getPaymentMethodIcon(method: string): string {
  const icons: Record<string, string> = {
    'Cash': '💵',
    'Bank Transfer': '🏦',
    'eSewa': '📱',
    'Khalti': '📱',
    'Credit Card': '💳',
    'Debit Card': '💳',
  };

  return icons[method] || '💰';
}

// Calculate savings rate
export function calculateSavingsRate(income: number, expense: number): number {
  if (income === 0) return 0;
  return ((income - expense) / income) * 100;
}

// Get budget status color
export function getBudgetStatusColor(percentage: number): string {
  if (percentage < 50) return 'text-green-600';
  if (percentage < 80) return 'text-yellow-600';
  if (percentage < 100) return 'text-orange-600';
  return 'text-red-600';
}

// Truncate text
export function truncate(text: string, length: number): string {
  if (text.length <= length) return text;
  return text.substring(0, length) + '...';
}

// Get relative time
export function getRelativeTime(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diffInMs = now.getTime() - d.getTime();
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

  if (diffInDays === 0) return 'Today';
  if (diffInDays === 1) return 'Yesterday';
  if (diffInDays < 7) return `${diffInDays} days ago`;
  if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} weeks ago`;
  if (diffInDays < 365) return `${Math.floor(diffInDays / 30)} months ago`;
  return `${Math.floor(diffInDays / 365)} years ago`;
}
