'use client';

import React, { useState, createContext, useContext } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronUp,
  Database,
  FileText,
  Globe,
  Pause,
  Search,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { cn } from '../../lib/utils';

// =============================================================================
// DESIGN SYSTEM CONSTANTS & SPRING TOKENS
// =============================================================================

const SPRING_PHYSICS = {
  type: 'spring' as const,
  stiffness: 300,
  damping: 32,
  mass: 0.6,
};

const MATRIX_DELAYS = [0, 0.12, 0.24, 0.12, 0.24, 0.36, 0.24, 0.36, 0.48];

// =============================================================================
// TYPES & INTERFACES
// =============================================================================

export type ActivityType =
  | 'thinking'
  | 'searching'
  | 'reading'
  | 'writing'
  | 'tool_execution'
  | 'api_request'
  | 'database_query'
  | 'code_execution'
  | 'completed'
  | 'failed'
  | 'cancelled';

export type ActivityStatus = 'pending' | 'running' | 'success' | 'error' | 'cancelled';

export interface AgentActivityItemData {
  id: string;
  type: ActivityType;
  title: string;
  description?: string;
  status: ActivityStatus;
  duration?: string;
  timestamp?: string;
  metadata?: Record<string, any>;
  details?: {
    input?: string | Record<string, any>;
    output?: string | Record<string, any>;
    codeSnippet?: string;
    language?: string;
  };
}

export interface AgentActivityContextValue {
  activities: AgentActivityItemData[];
  isRunning?: boolean;
  expandedIds: Set<string>;
  toggleExpand: (id: string) => void;
  expandAll: () => void;
  collapseAll: () => void;
  accentColor?: string;
}

const AgentActivityContext = createContext<AgentActivityContextValue | null>(null);

export function useAgentActivity() {
  const ctx = useContext(AgentActivityContext);
  if (!ctx) {
    throw new Error('AgentActivity compound subcomponents must be used within <AgentActivity>');
  }
  return ctx;
}

// =============================================================================
// HELPER: 3x3 MATRIX SQUARE LOADER & LOG ICONS
// =============================================================================

export function MatrixSquareLoader({ isRunning }: { isRunning?: boolean }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      className="grid size-3.5 shrink-0 grid-cols-3 gap-[2px]"
      aria-hidden="true"
    >
      {MATRIX_DELAYS.map((delay, idx) =>
        isRunning && !shouldReduceMotion ? (
          <motion.span
            key={idx}
            className="rounded-[1.5px] bg-accent"
            animate={{ opacity: [0.22, 0.95, 0.22] }}
            transition={{
              duration: 1.05,
              repeat: Infinity,
              delay,
              ease: 'easeInOut',
            }}
          />
        ) : (
          <span
            key={idx}
            className={cn(
              'rounded-[1.5px] bg-accent',
              isRunning ? 'opacity-75' : idx % 2 === 0 ? 'opacity-55' : 'opacity-25'
            )}
          />
        )
      )}
    </div>
  );
}

export function getActivityIcon(type: ActivityType, status: ActivityStatus): React.ReactNode {
  if (status === 'running') {
    return (
      <span
        className="size-2.5 rounded-full border-[1.75px] border-accent border-t-transparent animate-spin"
        aria-hidden="true"
      />
    );
  }
  if (status === 'error') {
    return <AlertCircle className="size-3 text-danger stroke-[2]" />;
  }
  if (status === 'cancelled') {
    return <Pause className="size-2.5 text-muted stroke-[2]" />;
  }

  switch (type) {
    case 'searching':
      return <Search className="size-2.5 text-muted stroke-[2]" />;
    case 'thinking':
      return <Sparkles className="size-2.5 text-muted stroke-[2]" />;
    case 'database_query':
      return <Database className="size-2.5 text-muted stroke-[2]" />;
    case 'api_request':
      return <Globe className="size-2.5 text-muted stroke-[2]" />;
    case 'code_execution':
    case 'tool_execution':
      return <Terminal className="size-2.5 text-muted stroke-[2]" />;
    case 'completed':
      return <Check className="size-2.5 text-emerald-600 dark:text-emerald-400 stroke-[2.25]" />;
    case 'reading':
    case 'writing':
    default:
      return <FileText className="size-2.5 text-muted stroke-[2]" />;
  }
}

// =============================================================================
// SUB-COMPONENTS
// =============================================================================

export interface AgentActivityHeaderProps {
  title?: string;
  agentName?: string;
  showControls?: boolean;
  isListOpen?: boolean;
  onToggleList?: () => void;
  className?: string;
}

export const AgentActivityHeader: React.FC<AgentActivityHeaderProps> = ({
  title = 'Exploring steps',
  isListOpen = true,
  onToggleList,
  className,
}) => {
  const { isRunning } = useAgentActivity();

  return (
    <button
      type="button"
      onClick={onToggleList}
      aria-expanded={isListOpen}
      className={cn(
        'group flex w-full cursor-pointer items-center gap-2 py-1 text-left select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md',
        className
      )}
    >
      <MatrixSquareLoader isRunning={isRunning} />
      <span
        className={cn(
          'text-xs font-medium tracking-tight transition-colors',
          isRunning ? 'text-muted group-hover:text-foreground' : 'text-muted group-hover:text-foreground'
        )}
      >
        {title}
      </span>
      <ChevronUp
        className={cn(
          'size-3.5 text-muted transition-transform duration-200',
          !isListOpen && 'rotate-180'
        )}
      />
    </button>
  );
};

export interface AgentActivityItemProps {
  activity: AgentActivityItemData;
  isLast?: boolean;
  className?: string;
}

export const AgentActivityItem: React.FC<AgentActivityItemProps> = ({
  activity,
  isLast = false,
  className,
}) => {
  const { expandedIds, toggleExpand } = useAgentActivity();
  const isExpanded = expandedIds.has(activity.id);
  const hasDetails = Boolean(activity.details || activity.metadata);
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={shouldReduceMotion ? { duration: 0 } : SPRING_PHYSICS}
      className={cn('relative flex items-start gap-2.5 group', className)}
    >
      {/* Subtle vertical timeline connector line */}
      {!isLast && (
        <div className="absolute left-[10px] top-5 bottom-[-6px] w-px bg-border/80" />
      )}

      {/* Status / Type Circular Badge */}
      <div className="relative z-10 flex size-5 shrink-0 items-center justify-center mt-0.5">
        <div
          className={cn(
            'flex size-5 items-center justify-center rounded-full transition-colors',
            activity.status === 'running'
              ? 'bg-accent/15'
              : activity.status === 'error'
              ? 'bg-danger/15'
              : 'bg-surface-secondary border border-border/60'
          )}
        >
          {getActivityIcon(activity.type, activity.status)}
        </div>
      </div>

      {/* Item Body */}
      <div className="flex-1 min-w-0 pb-2">
        <div
          onClick={() => hasDetails && toggleExpand(activity.id)}
          className={cn(
            'select-none transition-colors',
            hasDetails && 'cursor-pointer group/row'
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className={cn(
                'text-xs tracking-tight transition-colors truncate',
                activity.status === 'running'
                  ? 'font-semibold text-foreground'
                  : 'font-normal text-foreground/85 group-hover/row:text-foreground'
              )}
            >
              {activity.title}
            </span>

            {(activity.duration || hasDetails) && (
              <div className="flex items-center gap-1.5 shrink-0 text-[11px] text-muted tabular-nums">
                {activity.duration && <span>{activity.duration}</span>}
                {hasDetails && (
                  <ChevronDown
                    className={cn(
                      'size-3 text-muted transition-transform duration-200',
                      isExpanded && 'rotate-180'
                    )}
                  />
                )}
              </div>
            )}
          </div>
        </div>

        {/* Expandable Details Drawer */}
        <AnimatePresence>
          {hasDetails && isExpanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={shouldReduceMotion ? { duration: 0 } : SPRING_PHYSICS}
              className="overflow-hidden mt-2 pt-2 pl-2.5 border-l border-border/60 space-y-2 font-sans text-xs"
            >
              {activity.description && (
                <p className="text-[11px] text-muted leading-relaxed">
                  {activity.description}
                </p>
              )}

              {activity.details?.input && (
                <div className="space-y-1">
                  <div className="text-[10px] font-medium text-muted">
                    Parameters
                  </div>
                  <div className="p-2 rounded-lg bg-surface-secondary/70 border border-border/50 text-foreground text-[11px] leading-relaxed overflow-x-auto select-text">
                    {typeof activity.details.input === 'string'
                      ? activity.details.input
                      : JSON.stringify(activity.details.input, null, 2)}
                  </div>
                </div>
              )}

              {activity.details?.codeSnippet && (
                <div className="space-y-1">
                  <div className="text-[10px] font-medium text-muted">
                    {activity.details.language || 'Code'}
                  </div>
                  <pre className="p-2 rounded-lg bg-surface-secondary/70 border border-border/50 text-foreground text-[11px] leading-relaxed overflow-x-auto select-text font-mono">
                    <code>{activity.details.codeSnippet}</code>
                  </pre>
                </div>
              )}

              {activity.details?.output && (
                <div className="space-y-1">
                  <div className="text-[10px] font-medium text-muted">
                    Output Result
                  </div>
                  <div className="p-2 rounded-lg bg-surface-secondary/70 border border-border/50 text-muted text-[11px] leading-relaxed overflow-x-auto select-text">
                    {typeof activity.details.output === 'string'
                      ? activity.details.output
                      : JSON.stringify(activity.details.output, null, 2)}
                  </div>
                </div>
              )}

              {activity.metadata && Object.keys(activity.metadata).length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-0.5 text-[11px] text-muted">
                  {Object.entries(activity.metadata).map(([key, val]) => (
                    <span
                      key={key}
                      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-surface-secondary border border-border/50 text-[10px]"
                    >
                      <span>{key}:</span>
                      <span className="text-foreground font-medium">{String(val)}</span>
                    </span>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export interface AgentActivityTimelineProps {
  className?: string;
}

export const AgentActivityTimeline: React.FC<AgentActivityTimelineProps> = ({ className }) => {
  const { activities } = useAgentActivity();
  const visibleActivities = activities.filter((a) => a.status !== 'pending');

  if (visibleActivities.length === 0) {
    return null;
  }

  return (
    <div className={cn('pt-1.5 pl-0.5', className)}>
      {visibleActivities.map((activity, index) => (
        <AgentActivityItem
          key={activity.id}
          activity={activity}
          isLast={index === visibleActivities.length - 1}
        />
      ))}
    </div>
  );
};

// =============================================================================
// ROOT COMPOUND COMPONENT & STANDALONE
// =============================================================================

export interface AIAgentActivityProps {
  activities: AgentActivityItemData[];
  isRunning?: boolean;
  title?: string;
  agentName?: string;
  thoughtSummary?: string;
  thoughtDuration?: string;
  accentColor?: string;
  defaultExpandedIds?: string[];
  className?: string;
  children?: React.ReactNode;
}

export const AIAgentActivity: React.FC<AIAgentActivityProps> = ({
  activities = [],
  isRunning = false,
  title = 'Exploring steps',
  thoughtSummary,
  thoughtDuration,
  accentColor,
  defaultExpandedIds = [],
  className,
  children,
}) => {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set(defaultExpandedIds));
  const [isThoughtOpen, setIsThoughtOpen] = useState(true);
  const [isListOpen, setIsListOpen] = useState(true);
  const shouldReduceMotion = useReducedMotion();

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const expandAll = () => {
    setExpandedIds(new Set(activities.map((a) => a.id)));
  };

  const collapseAll = () => {
    setExpandedIds(new Set());
  };

  const contextValue: AgentActivityContextValue = {
    activities,
    isRunning,
    expandedIds,
    toggleExpand,
    expandAll,
    collapseAll,
    accentColor,
  };

  return (
    <AgentActivityContext.Provider value={contextValue}>
      <div
        style={{
          fontFamily: "var(--font-sans, 'Geist', sans-serif)",
          ...(accentColor ? ({ '--accent-custom': accentColor } as React.CSSProperties) : {}),
        }}
        className={cn('w-full font-sans text-foreground space-y-2', className)}
      >
        {children || (
          <>
            {(thoughtSummary || thoughtDuration) && (
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => setIsThoughtOpen((prev) => !prev)}
                  aria-expanded={isThoughtOpen}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-muted hover:text-foreground transition-colors select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
                >
                  <span>
                    Thought for{' '}
                    <span className="font-medium text-foreground">
                      {thoughtDuration || '1s'}
                    </span>
                  </span>
                  <ChevronUp
                    className={cn(
                      'size-3.5 transition-transform duration-200',
                      !isThoughtOpen && 'rotate-180'
                    )}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isThoughtOpen && thoughtSummary && (
                    <motion.p
                      initial={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={shouldReduceMotion ? undefined : { opacity: 0, height: 0 }}
                      transition={shouldReduceMotion ? { duration: 0 } : SPRING_PHYSICS}
                      className="overflow-hidden text-xs leading-relaxed text-muted"
                    >
                      {thoughtSummary}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            )}

            <div>
              <AgentActivityHeader
                title={title}
                isListOpen={isListOpen}
                onToggleList={() => setIsListOpen((prev) => !prev)}
              />

              <AnimatePresence initial={false}>
                {isListOpen && (
                  <motion.div
                    initial={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, height: 0 }}
                    transition={shouldReduceMotion ? { duration: 0 } : SPRING_PHYSICS}
                    className="overflow-hidden"
                  >
                    <AgentActivityTimeline />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </>
        )}
      </div>
    </AgentActivityContext.Provider>
  );
};
