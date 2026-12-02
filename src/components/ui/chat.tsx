'use client';

import React, { useState, useRef, useEffect, useMemo, createContext, useContext } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  Send,
  Paperclip,
  X,
  FileText,
  Image as ImageIcon,
  Check,
  Copy,
  RotateCw,
  Sparkles,
  User,
  Bot,
  AlertCircle,
  MessageSquare,
  Plus,
  Trash2,
  PanelLeft,
  MoreHorizontal,
  Pencil,
} from 'lucide-react';
import { Modal, Button, Input } from '@heroui/react';
import { cn, copyToClipboard } from '../../lib/utils';
import { AIResponse } from './ai-response';
import { AIAgentActivity, type AgentActivityItemData } from './ai-agent-activity';
import { PromptInput, type PromptModel, type PromptSubmit } from './prompt-input';
import {
  ContentApprovalCard,
  type ContentApprovalData,
} from '../molecules/ContentApprovalCard';

// =============================================================================
// DESIGN SYSTEM CONSTANTS & SPRING TOKENS
// =============================================================================

const SPRING_PHYSICS = {
  type: 'spring' as const,
  stiffness: 320,
  damping: 34,
  mass: 0.7,
};

const chatFocus = 'outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-foreground/35';

// =============================================================================
// TYPES & INTERFACES
// =============================================================================

export type MessageRole = 'user' | 'assistant' | 'system';
export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'failed' | 'streaming';

export interface ChatAttachment {
  id: string;
  name: string;
  size?: string;
  type?: 'image' | 'file' | 'code';
  url?: string;
}

export interface ChatMessageItem {
  id: string;
  role: MessageRole;
  content: string;
  author?: string;
  timestamp?: string;
  status?: MessageStatus;
  attachments?: ChatAttachment[];
  activities?: AgentActivityItemData[];
  thoughtSummary?: string;
  thoughtDuration?: string;
  approval?: ContentApprovalData;
}

export interface ChatConversationThread {
  id: string;
  title: string;
  timestamp: string;
  group?: 'Today' | 'Yesterday' | 'Previous' | string;
}

export interface ChatContextValue {
  messages: ChatMessageItem[];
  onSendMessage: (content: string, attachments?: ChatAttachment[]) => void;
  isGenerating?: boolean;
  activeActivities?: AgentActivityItemData[];
  activeThoughtSummary?: string;
  activeThoughtDuration?: string;
  activeThreadId?: string;
  onSelectThread?: (threadId: string) => void;
  onNewChat?: () => void;
  onRenameThread?: (threadId: string, newTitle: string) => void;
  onDeleteThread?: (threadId: string) => void;
  onApprovalAction?: (messageId: string, action: 'approve' | 'decline', alwaysAllow?: boolean) => void;
  isSidebarOpen: boolean;
  setIsSidebarOpen: (open: boolean) => void;
  sidebarMode?: 'inline' | 'overlay';
  threads?: ChatConversationThread[];
  accentColor?: string;
}

const ChatContext = createContext<ChatContextValue | null>(null);

export function useChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) {
    throw new Error('Chat compound subcomponents must be used within <Chat>');
  }
  return ctx;
}

// =============================================================================
// SUB-COMPONENTS (MOBILE-FIRST & MINIMAL)
// =============================================================================

export interface ChatHeaderProps {
  title?: string;
  subtitle?: string;
  modelBadge?: string;
  className?: string;
}

export const ChatHeader: React.FC<ChatHeaderProps> = ({
  title = 'AI Assistant',
  subtitle = 'Claude 3.7 Sonnet',
  modelBadge,
  className,
}) => {
  const { isSidebarOpen, setIsSidebarOpen, threads } = useChat();
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      className={cn(
        'flex min-h-16 items-center justify-between gap-3 border-b border-border bg-surface px-5 select-none',
        className
      )}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        {threads && threads.length > 0 && (
          <motion.button
            type="button"
            whileTap={shouldReduceMotion ? undefined : { scale: 0.94 }}
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            title={isSidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
            aria-label="Toggle chat thread history"
            aria-expanded={isSidebarOpen}
            className={cn('rounded-lg p-2 text-muted transition-colors hover:bg-surface-secondary hover:text-foreground', chatFocus)}
          >
            <PanelLeft className="w-4 h-4" />
          </motion.button>
        )}

        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-surface-secondary text-foreground">
          <Bot className="size-4" />
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="truncate text-sm font-semibold text-foreground">{title}</h3>
            {modelBadge && (
              <span className="rounded-md border border-neutral-200/80 dark:border-neutral-800 bg-neutral-100/60 dark:bg-neutral-900/60 px-1.5 py-0.5 font-sans text-[10px] text-text-muted">
                {modelBadge}
              </span>
            )}
          </div>
          {subtitle && <p className="truncate text-xs text-muted">{subtitle}</p>}
        </div>
      </div>

      {/* Clear chat button removed per request */}
    </div>
  );
};

export interface ChatSidebarProps {
  className?: string;
}

export const ChatSidebar: React.FC<ChatSidebarProps> = ({ className }) => {
  const { threads = [], activeThreadId, onSelectThread, onNewChat, onRenameThread, onDeleteThread, isSidebarOpen, setIsSidebarOpen, sidebarMode = 'inline' } = useChat();
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [editingThread, setEditingThread] = useState<{ id: string; title: string } | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [deletingThreadId, setDeletingThreadId] = useState<string | null>(null);

  // Group threads by group property
  const grouped = useMemo(() => {
    const groups: Record<string, ChatConversationThread[]> = {};
    threads.forEach((t) => {
      const g = t.group || 'Today';
      if (!groups[g]) groups[g] = [];
      groups[g].push(t);
    });
    return groups;
  }, [threads]);

  if (!isSidebarOpen) {
    return null;
  }

  const isOverlay = sidebarMode === 'overlay';

  return (
    <>
      {/* Backdrop for mobile or overlay mode */}
      <div
        onClick={() => setIsSidebarOpen(false)}
        className={cn(
          'absolute inset-0 z-20 bg-black/30 backdrop-blur-[1px]',
          !isOverlay && 'md:hidden'
        )}
      />

      <aside
        className={cn(
          'z-30 flex w-56 shrink-0 flex-col border-r border-border bg-surface-secondary',
          isOverlay
            ? 'absolute inset-y-0 left-0 shadow-elevated'
            : 'absolute inset-y-0 left-0 shadow-elevated md:static md:shadow-none',
          className
        )}
      >
        {/* Sidebar Header: title left, new chat button right */}
        <div className="flex min-h-16 items-center justify-between gap-2 border-b border-border px-3">
          <span className="text-sm font-semibold text-foreground">Artisan AI</span>
          <button
            type="button"
            onClick={() => {
              onNewChat?.();
              if (isOverlay) setIsSidebarOpen(false);
            }}
            aria-label="New conversation"
            title="New conversation"
            className={cn('flex h-9 w-9 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-surface-tertiary', chatFocus)}
          >
            <Plus className="size-4" />
          </button>
        </div>

        {/* Conversation List */}
        <div className="flex-1 space-y-5 overflow-y-auto px-2 py-4">
          {(Object.entries(grouped) as [string, ChatConversationThread[]][]).map(([groupTitle, list]) => (
            <div key={groupTitle} className="space-y-1">
              <div className="px-3 pb-1 text-xs font-medium text-muted">
                {groupTitle}
              </div>
              {list.map((thread) => {
                const isActive = thread.id === activeThreadId;
                const menuOpen = openMenuId === thread.id;
                return (
                  <div key={thread.id} className="group relative">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectThread?.(thread.id);
                        setIsSidebarOpen(false);
                      }}
                      className={cn(
                        'flex h-9 w-full items-center gap-2 truncate rounded-lg px-3 pr-9 text-left text-sm transition-colors',
                        chatFocus,
                        isActive
                          ? 'bg-surface-tertiary font-medium text-foreground'
                          : 'text-muted hover:bg-surface-tertiary hover:text-foreground'
                      )}
                    >
                      <MessageSquare className="size-4 shrink-0 opacity-60" />
                      <span className="truncate">{thread.title}</span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenMenuId(menuOpen ? null : thread.id);
                      }}
                      aria-label="More options"
                      className={cn(
                        'absolute right-1 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted opacity-0 transition-opacity hover:bg-surface hover:text-foreground group-hover:opacity-100',
                        menuOpen && 'opacity-100'
                      )}
                    >
                      <MoreHorizontal className="size-4" />
                    </button>
                    {menuOpen && (
                      <div className="absolute right-1 top-9 z-50 w-40 rounded-lg border border-border bg-surface p-1 shadow-elevated">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingThread({ id: thread.id, title: thread.title });
                            setEditTitle(thread.title);
                            setOpenMenuId(null);
                          }}
                          className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm text-foreground hover:bg-surface-secondary"
                        >
                          <Pencil className="size-4" /> Edit name
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeletingThreadId(thread.id);
                            setOpenMenuId(null);
                          }}
                          className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm text-danger hover:bg-danger/10"
                        >
                          <Trash2 className="size-4" /> Delete
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </aside>

      {/* Rename modal */}
      <Modal isOpen={!!editingThread} onOpenChange={(open) => { if (!open) setEditingThread(null); }}>
        <Modal.Backdrop>
          <Modal.Container placement="center">
            <Modal.Dialog className="w-[min(400px,calc(100vw-2rem))] rounded-2xl border border-border bg-surface p-5 shadow-overlay">
              <h3 className="text-base font-semibold text-foreground">Rename chat</h3>
              <div className="mt-3">
                <Input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} autoFocus />
              </div>
              <div className="mt-4 flex justify-end gap-2">
                <Button variant="ghost" size="sm" onPress={() => setEditingThread(null)}>Cancel</Button>
                <Button variant="primary" size="sm" onPress={() => {
                  if (editingThread && editTitle.trim()) onRenameThread?.(editingThread.id, editTitle.trim());
                  setEditingThread(null);
                }}>Save</Button>
              </div>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>

      {/* Delete confirmation modal */}
      <Modal isOpen={!!deletingThreadId} onOpenChange={(open) => { if (!open) setDeletingThreadId(null); }}>
        <Modal.Backdrop>
          <Modal.Container placement="center">
            <Modal.Dialog className="w-[min(400px,calc(100vw-2rem))] rounded-2xl border border-border bg-surface p-5 shadow-overlay">
              <h3 className="text-base font-semibold text-foreground">Delete chat?</h3>
              <p className="mt-2 text-sm text-muted">This action cannot be undone.</p>
              <div className="mt-4 flex justify-end gap-2">
                <Button variant="ghost" size="sm" onPress={() => setDeletingThreadId(null)}>Cancel</Button>
                <Button variant="danger" size="sm" onPress={() => {
                  if (deletingThreadId) onDeleteThread?.(deletingThreadId);
                  setDeletingThreadId(null);
                }}>Delete</Button>
              </div>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>
    </>
  );
};

const ChatCodeBlock: React.FC<{ language?: string; code: string }> = ({ language, code }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    copyToClipboard(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="my-2 rounded-xl border border-neutral-300 dark:border-neutral-800 bg-neutral-900 text-neutral-100 overflow-hidden shadow-xs">
      <div className="flex items-center justify-between px-3 py-1.5 bg-neutral-950/80 border-b border-neutral-800 text-[10px] font-sans text-neutral-400">
        <span className="uppercase tracking-wider font-semibold text-[9px] text-neutral-400">{language || 'code'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1 hover:text-white transition-colors cursor-pointer"
        >
          {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="p-3 font-sans text-[11px] leading-relaxed max-w-full overflow-x-auto text-neutral-200">
        <code>{code}</code>
      </pre>
    </div>
  );
};

function renderChatMessageContent(content: string, isUser: boolean) {
  if (isUser) {
    return <div className="whitespace-pre-wrap">{content}</div>;
  }

  if (!content.includes('```')) {
    const parts = content.split(/(`[^`]+`)/g);
    return (
      <div className="whitespace-pre-wrap">
        {parts.map((part, i) => {
          if (part.startsWith('`') && part.endsWith('`')) {
            return (
              <code
                key={i}
                className="px-1.5 py-0.5 rounded bg-neutral-200/80 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-200 font-sans text-[11px]"
              >
                {part.slice(1, -1)}
              </code>
            );
          }
          return part;
        })}
      </div>
    );
  }

  const chunks: Array<{ type: 'text' | 'code'; language?: string; text: string }> = [];
  const lines = content.split('\n');
  let currentText: string[] = [];
  let inCode = false;
  let codeLang = '';
  let codeLines: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim().startsWith('```')) {
      if (!inCode) {
        if (currentText.length > 0) {
          chunks.push({ type: 'text', text: currentText.join('\n') });
          currentText = [];
        }
        inCode = true;
        codeLang = line.trim().replace(/^```/, '') || 'text';
        codeLines = [];
      } else {
        inCode = false;
        chunks.push({ type: 'code', language: codeLang, text: codeLines.join('\n') });
        codeLines = [];
      }
    } else if (inCode) {
      codeLines.push(line);
    } else {
      currentText.push(line);
    }
  }

  if (inCode && codeLines.length > 0) {
    chunks.push({ type: 'code', language: codeLang, text: codeLines.join('\n') });
  } else if (currentText.length > 0) {
    chunks.push({ type: 'text', text: currentText.join('\n') });
  }

  return (
    <div className="space-y-2">
      {chunks.map((chunk, idx) => {
        if (chunk.type === 'code') {
          return <ChatCodeBlock key={idx} language={chunk.language} code={chunk.text} />;
        }

        const parts = chunk.text.split(/(`[^`]+`)/g);
        return (
          <div key={idx} className="whitespace-pre-wrap">
            {parts.map((part, pIdx) => {
              if (part.startsWith('`') && part.endsWith('`')) {
                return (
                  <code
                    key={pIdx}
                    className="px-1.5 py-0.5 rounded bg-neutral-200/80 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-200 font-sans text-[11px]"
                  >
                    {part.slice(1, -1)}
                  </code>
                );
              }
              return part;
            })}
          </div>
        );
      })}
    </div>
  );
}

export interface ChatMessageProps {
  message: ChatMessageItem;
  onRetry?: (messageId: string) => void;
  className?: string;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message, onRetry, className }) => {
  const [copied, setCopied] = useState(false);
  const { onApprovalAction } = useChat();
  const isUser = message.role === 'user';
  const isAssistant = message.role === 'assistant';
  const shouldReduceMotion = useReducedMotion();

  const handleCopy = () => {
    copyToClipboard(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={shouldReduceMotion ? { duration: 0 } : SPRING_PHYSICS}
      className={cn(
        'flex gap-2.5 text-sm',
        isUser ? 'flex-row-reverse' : 'flex-row',
        className
      )}
    >
      {/* Avatar */}
      <div
        className={cn(
          'flex size-7 shrink-0 items-center justify-center rounded-lg',
          isUser
            ? 'bg-foreground text-background'
            : 'bg-surface-secondary text-foreground'
        )}
      >
        {isUser ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
      </div>

      {/* Bubble + Metadata */}
      <div className={cn('flex max-w-[88%] min-w-0 flex-col sm:max-w-[80%]', isUser ? 'items-end' : 'items-start')}>
        {/* Author / Timestamp */}
        <div className="mb-1 flex items-center gap-1.5 px-1 text-xs text-muted">
          <span>{message.author || (isUser ? 'You' : 'Assistant')}</span>
          {message.timestamp && <span>· {message.timestamp}</span>}
        </div>

        {/* Message Container */}
        {isAssistant ? (
          <div className="w-full space-y-2">
            {message.activities && message.activities.length > 0 && (
              <AIAgentActivity
                activities={message.activities}
                isRunning={message.status === 'streaming'}
                title="Exploring steps"
                thoughtSummary={message.thoughtSummary}
                thoughtDuration={message.thoughtDuration}
                className="px-1"
              />
            )}
            <AIResponse
              status={
                message.status === 'streaming'
                  ? 'streaming'
                  : message.status === 'failed'
                    ? 'error'
                    : 'complete'
              }
              modelName={message.author || 'EasyAI Assistant'}
              content={message.content}
              onRegenerate={onRetry ? () => onRetry(message.id) : undefined}
              className="w-full !rounded-xl !bg-surface !p-4 !shadow-none sm:!p-5"
            />
            {message.approval && (
              <ContentApprovalCard
                data={message.approval}
                onApprove={(alwaysAllow) =>
                  onApprovalAction?.(message.id, 'approve', alwaysAllow)
                }
                onDecline={() => onApprovalAction?.(message.id, 'decline')}
              />
            )}
          </div>
        ) : (
        <div
          className={cn(
            'p-3 sm:p-3.5 rounded-2xl text-xs leading-relaxed transition-colors break-words overflow-hidden',
            isUser
              ? 'bg-neutral-900 text-white dark:bg-[#2C2C30] dark:text-white border border-transparent dark:border-neutral-700/60 rounded-tr-xs shadow-xs'
              : 'bg-neutral-100/80 dark:bg-[#1E1E22] text-neutral-900 dark:text-[#F4F4F5] border border-neutral-200/80 dark:border-neutral-800 rounded-tl-xs shadow-xs'
          )}
        >
          {/* Attachments inside bubble */}
          {message.attachments && message.attachments.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-2 pb-2 border-b border-border/40">
              {message.attachments.map((att) => (
                <div
                  key={att.id}
                  className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-surface border border-border text-[10px] font-sans text-text-primary"
                >
                  {att.type === 'image' ? (
                    <ImageIcon className="w-3 h-3 text-text-muted" />
                  ) : (
                    <FileText className="w-3 h-3 text-text-muted" />
                  )}
                  <span className="truncate max-w-[120px]">{att.name}</span>
                  {att.size && <span className="text-text-muted">({att.size})</span>}
                </div>
              ))}
            </div>
          )}

          {/* Content */}
          {renderChatMessageContent(message.content, isUser)}

          {/* Streaming cursor indicator */}
          {message.status === 'streaming' && (
            <span className="inline-block w-1.5 h-3 ml-1 align-baseline bg-current animate-pulse" />
          )}

          {/* Error / retry state */}
          {message.status === 'failed' && (
            <div className="mt-2 flex items-center gap-2 text-rose-500 font-sans text-[11px]">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>Failed to send</span>
              {onRetry && (
                <button
                  type="button"
                  onClick={() => onRetry(message.id)}
                  className="underline underline-offset-2 ml-1 text-text-primary hover:text-white cursor-pointer"
                >
                  Retry
                </button>
              )}
            </div>
          )}
        </div>
        )}

        {/* Action bar for assistant messages (rendered by AIResponse) */}
        {false && isAssistant && message.status !== 'streaming' && (
          <div className="flex items-center gap-1 mt-1 px-1">
            <motion.button
              type="button"
              whileTap={shouldReduceMotion ? undefined : { scale: 0.94 }}
              onClick={handleCopy}
              title="Copy message"
              aria-label={copied ? 'Message copied' : 'Copy message'}
              className="p-1 rounded text-text-muted hover:text-text-primary hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors focus-ring cursor-pointer"
            >
              {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
            </motion.button>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export interface ChatMessagesProps {
  className?: string;
  emptyPlaceholder?: React.ReactNode;
}

export const ChatMessages: React.FC<ChatMessagesProps> = ({
  className,
  emptyPlaceholder,
}) => {
  const { messages, isGenerating, activeActivities, activeThoughtSummary, activeThoughtDuration, onSendMessage } = useChat();
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof bottomRef.current?.scrollIntoView === 'function') {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isGenerating]);

  if (messages.length === 0 && isGenerating) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-8 text-center text-xs text-text-muted">
        <p className="shimmer-text text-sm font-medium">Artisan AI sedang menyiapkan respons…</p>
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-8 text-center text-xs text-text-muted">
        {emptyPlaceholder || (
          <div className="max-w-sm space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 flex items-center justify-center text-text-primary mx-auto mb-3 shadow-xs">
              <Sparkles className="w-4 h-4" />
            </div>
            <h4 className="font-semibold text-text-primary">Start a conversation</h4>
            <p className="text-[11px] text-text-muted">
              Ask anything, request component blueprints, or run interactive code analysis.
            </p>
            <div className="flex flex-wrap justify-center gap-2 pt-2">
              {[
                "Buatkan 3 ide konten Instagram untuk campaign Harbolnas",
                "Buatkan carousel edukasi tentang design system",
                "Buatkan hook Reels 3 detik pertama",
              ].map((sug) => (
                <button
                  key={sug}
                  type="button"
                  onClick={() => onSendMessage?.(sug)}
                  className="rounded-full border border-border bg-surface px-3 py-1.5 text-[11px] text-foreground transition-colors hover:bg-surface-secondary"
                >
                  {sug}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={cn('min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-7', className)}>
      <div className="mx-auto max-w-2xl space-y-5">
        {messages.map((msg) => (
          <ChatMessage key={msg.id} message={msg} />
        ))}
        {isGenerating && activeActivities && activeActivities.length > 0 && (
          <div className="max-w-[88%] sm:max-w-[80%]">
            <AIAgentActivity
              activities={activeActivities}
              isRunning={true}
              title="Exploring steps"
              thoughtSummary={activeThoughtSummary}
              thoughtDuration={activeThoughtDuration}
              className="px-1"
            />
          </div>
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
};

export interface ChatComposerProps {
  placeholder?: string;
  allowAttachments?: boolean;
  className?: string;
}

export const ChatComposer: React.FC<ChatComposerProps> = ({
  placeholder = 'Ask a question or type a message...',
  allowAttachments = true,
  className,
}) => {
  const { onSendMessage, isGenerating, accentColor } = useChat();
  const [input, setInput] = useState('');
  const [attachments, setAttachments] = useState<ChatAttachment[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const handleSend = () => {
    if ((!input.trim() && attachments.length === 0) || isGenerating) return;
    onSendMessage(input.trim(), attachments);
    setInput('');
    setAttachments([]);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newAtts: ChatAttachment[] = Array.from(files).map((f, i) => ({
      id: `att-${Date.now()}-${i}`,
      name: f.name,
      size: `${(f.size / 1024).toFixed(1)} KB`,
      type: f.type.startsWith('image/') ? 'image' : 'file',
    }));

    setAttachments((prev) => [...prev, ...newAtts]);
    e.target.value = '';
  };

  const removeAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  };

  // Auto-grow textarea height up to a max
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 160)}px`;
    }
  }, [input]);

  return (
    <div className={cn('p-2 sm:p-4 border-t border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-[#121214]', className)}>
      {/* Selected attachments chips */}
      <AnimatePresence>
        {attachments.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={SPRING_PHYSICS}
            className="flex flex-wrap gap-1.5 mb-2 overflow-hidden"
          >
            {attachments.map((att) => (
              <div
                key={att.id}
                className="flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-[10px] font-sans text-text-primary"
              >
                {att.type === 'image' ? <ImageIcon className="w-3 h-3" /> : <FileText className="w-3 h-3" />}
                <span className="truncate max-w-[110px]">{att.name}</span>
                <button
                  type="button"
                  onClick={() => removeAttachment(att.id)}
                  className="text-text-muted hover:text-text-primary ml-1 p-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input Enclosure */}
      <div className="relative rounded-xl border border-neutral-200/80 dark:border-neutral-800 bg-neutral-50/60 dark:bg-neutral-900/60 p-1.5 sm:p-2 focus-within:border-neutral-400 dark:focus-within:border-neutral-600 transition-colors shadow-xs">
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          rows={1}
          className="w-full resize-none bg-transparent px-2 py-1 text-xs sm:text-sm text-text-primary placeholder:text-text-muted focus:outline-none font-sans max-h-40 leading-relaxed"
        />

        {/* Toolbar & Send Button */}
        <div className="flex items-center justify-between pt-1.5 px-1 border-t border-neutral-200/60 dark:border-neutral-800/60 text-xs">
          <div className="flex items-center gap-1.5">
            {allowAttachments && (
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  title="Attach file or image"
                  aria-label="Attach file"
                  className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors focus-ring cursor-pointer"
                >
                  <Paperclip className="w-3.5 h-3.5" />
                </button>
              </>
            )}

            <span className="text-[10px] font-sans text-text-muted hidden sm:inline">
              Return to send, Shift+Return for newline
            </span>
          </div>

          <motion.button
            type="button"
            whileTap={shouldReduceMotion ? undefined : { scale: 0.94 }}
            onClick={handleSend}
            disabled={(!input.trim() && attachments.length === 0) || isGenerating}
            title="Send message"
            aria-label="Send message"
            style={accentColor ? { backgroundColor: accentColor } : undefined}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-text-primary text-background hover:opacity-90 disabled:opacity-30 disabled:cursor-not-allowed transition-all font-medium text-xs focus-ring cursor-pointer shadow-xs',
              accentColor && 'text-white'
            )}
          >
            {isGenerating ? (
              <RotateCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Send className="w-3.5 h-3.5" />
            )}
            <span className="font-semibold text-xs">Send</span>
          </motion.button>
        </div>
      </div>
    </div>
  );
};

// =============================================================================
// ROOT COMPOUND COMPONENT & STANDALONE
// =============================================================================

export interface ChatProps {
  messages: ChatMessageItem[];
  onSendMessage: (content: string, attachments?: ChatAttachment[]) => void;
  isGenerating?: boolean;
  activeActivities?: AgentActivityItemData[];
  activeThoughtSummary?: string;
  activeThoughtDuration?: string;
  threads?: ChatConversationThread[];
  activeThreadId?: string;
  accentColor?: string;
  defaultSidebarOpen?: boolean;
  sidebarMode?: 'inline' | 'overlay';
  onSelectThread?: (threadId: string) => void;
  onNewChat?: () => void;
  onRenameThread?: (threadId: string, newTitle: string) => void;
  onDeleteThread?: (threadId: string) => void;
  onClearChat?: () => void;
  onApprovalAction?: (messageId: string, action: 'approve' | 'decline', alwaysAllow?: boolean) => void;
  className?: string;
  children?: React.ReactNode;
}

export const Chat: React.FC<ChatProps> = ({
  messages,
  onSendMessage,
  isGenerating = false,
  activeActivities,
  activeThoughtSummary,
  activeThoughtDuration,
  threads,
  activeThreadId,
  accentColor,
  defaultSidebarOpen = true,
  sidebarMode = 'inline',
  onSelectThread,
  onNewChat,
  onRenameThread,
  onDeleteThread,
  onApprovalAction,
  className,
  children,
}) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(defaultSidebarOpen);

  const contextValue: ChatContextValue = {
    messages,
    onSendMessage,
    isGenerating,
    activeActivities,
    activeThoughtSummary,
    activeThoughtDuration,
    threads,
    activeThreadId,
    accentColor,
    onSelectThread,
    onNewChat,
    onRenameThread,
    onDeleteThread,
    onApprovalAction,
    isSidebarOpen,
    setIsSidebarOpen,
    sidebarMode,
  };

  return (
    <ChatContext.Provider value={contextValue}>
      <div
        style={{
          fontFamily: "var(--font-sans, 'Geist', sans-serif)",
          ...(accentColor ? ({ '--accent-custom': accentColor } as React.CSSProperties) : {}),
        }}
        className={cn(
          'relative flex h-[640px] w-full overflow-hidden rounded-2xl border border-border bg-surface font-sans text-foreground sm:h-[700px]',
          className
        )}
      >
        {children || (
          <>
            {threads && threads.length > 0 && <ChatSidebar />}
            <div className="flex min-w-0 flex-1 flex-col bg-surface">
              <ChatHeader />
              <ChatMessages />
              <div className="border-t border-border bg-surface px-4 pb-2 pt-3 sm:px-7">
                <div className="mx-auto max-w-2xl">
                <PromptInput
                  streaming={isGenerating}
                  models={
                    [
                      { id: 'fast', name: 'Fast', description: 'Quick answers', badge: 'Fast' },
                      { id: 'reasoning', name: 'Reasoning', description: 'Thinks longer', badge: 'Deep' },
                    ] satisfies PromptModel[]
                  }
                  onSend={({ text, files }: PromptSubmit) => {
                    const mapped: ChatAttachment[] | undefined =
                      files.length > 0
                        ? files.map((file, idx) => ({
                            id: `att-${Date.now()}-${idx}`,
                            name: file.name,
                            size: `${Math.max(1, Math.round(file.size / 1024))} KB`,
                            type: file.type.startsWith('image/') ? 'image' : 'file',
                          }))
                        : undefined;
                    onSendMessage(text, mapped);
                  }}
                  placeholder="Ask a question or type a message..."
                  maxHeight={160}
                  hint={false}
                />
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </ChatContext.Provider>
  );
};
