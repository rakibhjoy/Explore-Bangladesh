import React from 'react';
import { CheckCircle2, Clock, ShieldCheck, AlertCircle, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { VerificationStatus } from '@/types';
import { cn } from '@/utils/cn';

const CONFIG: Record<
  VerificationStatus,
  { key: string; className: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  verified: {
    key: 'verified',
    className: 'bg-forest-50 text-forest-700 border-forest-200',
    Icon: CheckCircle2,
  },
  official_source: {
    key: 'officialSource',
    className: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    Icon: ShieldCheck,
  },
  updated_recently: {
    key: 'updatedRecently',
    className: 'bg-sky-50 text-sky-800 border-sky-200',
    Icon: Clock,
  },
  community_submitted: {
    key: 'communitySubmitted',
    className: 'bg-amber-50 text-amber-800 border-amber-200',
    Icon: Users,
  },
  needs_verification: {
    key: 'needsVerification',
    className: 'bg-orange-50 text-orange-800 border-orange-200',
    Icon: AlertCircle,
  },
};

export const VerificationBadge: React.FC<{ status: VerificationStatus; className?: string }> = ({
  status,
  className,
}) => {
  const { t } = useTranslation('common');
  const item = CONFIG[status] || CONFIG.verified;
  const Icon = item.Icon;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        item.className,
        className
      )}
    >
      <Icon className="h-3.5 w-3.5" />
      {t(item.key)}
    </span>
  );
};

