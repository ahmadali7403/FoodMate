"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  CheckCheck,
  MessageCircle,
  Paperclip,
  RotateCcw,
  Send,
  Smile,
  Store,
  X,
} from "lucide-react";
import { Drawer } from "@/components/ui/Drawer";
import { ErrorState } from "@/components/ui/ErrorState";
import { useOrderChat, useSendOrderChat } from "@/lib/hooks/useOrders";
import { useAuthStore } from "@/store/useAuthStore";

const QUICK_REPLIES = [
  "Where is the rider?",
  "Thank you!",
  "Any extra dip?",
  "Is it on the way?",
];

const QUICK_EMOJIS = ["😊", "🙏", "👍", "🔥", "🍲", "😋"];

function formatDateGroupLabel(isoStr) {
  if (!isoStr) return "Today";
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return "Today";
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const msgDay = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diffDays = Math.round((today - msgDay) / 86400000);
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  return d.toLocaleDateString([], { month: "short", day: "numeric" });
}

export function OrderChatDrawer({
  customerId,
  restaurantId,
  orderNumber,
  restaurantName,
  restaurantLogo,
  open,
  onClose,
}) {
  const user = useAuthStore((s) => s.user);
  const resolvedCustomerId = customerId || user?.id;
  const [text, setText] = useState("");
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [optimisticMsgs, setOptimisticMsgs] = useState([]);
  const bottomRef = useRef(null);

  const { data, isLoading, isError, refetch } = useOrderChat(
    { customerId: resolvedCustomerId, restaurantId },
    {
      enabled: open && Boolean(resolvedCustomerId && restaurantId),
      refetchInterval: 5000,
    }
  );

  const sendMutation = useSendOrderChat();

  const allMessages = useMemo(() => {
    const serverMsgs = data?.messages || [];
    return [...serverMsgs, ...optimisticMsgs];
  }, [data?.messages, optimisticMsgs]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [allMessages.length]);

  const groupedMessages = useMemo(() => {
    const groups = [];
    let currentLabel = null;
    for (const msg of allMessages) {
      const label = formatDateGroupLabel(msg.createdAt);
      if (label !== currentLabel) {
        currentLabel = label;
        groups.push({ label, items: [msg] });
      } else {
        groups[groups.length - 1].items.push(msg);
      }
    }
    return groups;
  }, [allMessages]);

  const sendText = async (rawText, existingTempId = null) => {
    const msg = rawText.trim();
    if (!msg || !resolvedCustomerId || !restaurantId) return;

    const tempId = existingTempId || `opt-${crypto.randomUUID()}`;
    if (existingTempId) {
      setOptimisticMsgs((prev) =>
        prev.map((m) => (m.id === tempId ? { ...m, _status: "sending" } : m))
      );
    } else {
      setOptimisticMsgs((prev) => [
        ...prev,
        {
          id: tempId,
          senderRole: "customer",
          message: msg,
          isRead: false,
          createdAt: new Date().toISOString(),
          _status: "sending",
        },
      ]);
    }

    try {
      await sendMutation.mutateAsync({
        customer_id: resolvedCustomerId,
        restaurant_id: restaurantId,
        sender_type: "customer",
        sender_id: resolvedCustomerId,
        message: msg,
      });
      setOptimisticMsgs((prev) => prev.filter((m) => m.id !== tempId));
    } catch {
      setOptimisticMsgs((prev) =>
        prev.map((m) => (m.id === tempId ? { ...m, _status: "failed" } : m))
      );
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    const toSend = text;
    setText("");
    setEmojiOpen(false);
    sendText(toSend);
  };

  const headerNode = (
    <div className="flex items-center justify-between gap-2 border-b border-border bg-surface px-4 py-3">
      <div className="flex items-center gap-3 min-w-0">
        <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-border bg-bg flex items-center justify-center">
          {restaurantLogo ? (
            <img
              src={restaurantLogo}
              alt={restaurantName || "Restaurant"}
              className="h-full w-full object-cover"
            />
          ) : (
            <Store className="h-5 w-5 text-primary" />
          )}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-text truncate">
              Chat with {restaurantName || "Restaurant"}
            </h2>
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-success">
              <span className="h-2 w-2 rounded-full bg-success" />
              Online
            </span>
            {orderNumber && (
              <span className="rounded-full bg-pinkSoft px-2 py-0.5 text-[10px] font-bold text-primary">
                #{orderNumber}
              </span>
            )}
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onClose}
        aria-label="Close chat drawer"
        className="rounded-lg p-1.5 text-muted hover:bg-bg hover:text-text transition-colors shrink-0"
      >
        <X className="h-5 w-5" />
      </button>
    </div>
  );

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={`Chat with ${restaurantName || "Restaurant"}`}
      widthClass="sm:max-w-[420px]"
      headerContent={headerNode}
    >
      <div className="flex h-full flex-col justify-between p-4 gap-3">
        {/* Messages Area */}
        <div className="flex-1 space-y-4 overflow-y-auto pr-1">
          {isLoading ? (
            <div className="space-y-2.5">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-12 animate-pulse rounded-xl bg-bg" />
              ))}
            </div>
          ) : isError ? (
            <ErrorState
              title="Could not load messages"
              message="Please try again."
              onRetry={refetch}
            />
          ) : groupedMessages.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center space-y-2">
              <MessageCircle className="h-10 w-10 text-muted/40" />
              <p className="text-sm font-semibold text-text">No messages yet</p>
              <p className="text-xs text-muted max-w-xs">
                Tap a quick reply below or type a message to reach{" "}
                {restaurantName || "the restaurant"}.
              </p>
            </div>
          ) : (
            groupedMessages.map((group) => (
              <div key={group.label} className="space-y-2.5">
                <div className="flex justify-center">
                  <span className="rounded-full bg-bg px-3 py-0.5 text-[10px] font-semibold text-muted border border-border">
                    {group.label}
                  </span>
                </div>

                {group.items.map((m, idx) => {
                  const isCustomer =
                    (m.senderRole || "").toLowerCase() === "customer";
                  const isFailed = m._status === "failed";
                  const isSending = m._status === "sending";
                  return (
                    <div
                      key={m.id || idx}
                      className={`flex flex-col ${
                        isCustomer ? "items-end" : "items-start"
                      }`}
                    >
                      <div
                        className={`max-w-[82%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                          isCustomer
                            ? "bg-primary text-white rounded-br-sm"
                            : "bg-bg text-text border border-border rounded-bl-sm"
                        } ${isFailed ? "opacity-80" : ""}`}
                      >
                        <p>{m.message}</p>
                        <div
                          className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
                            isCustomer ? "text-white/80" : "text-muted"
                          }`}
                        >
                          {m.createdAt && (
                            <span>
                              {new Date(m.createdAt).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          )}
                          {isCustomer && !isFailed && (
                            <span>
                              {m.isRead ? (
                                <CheckCheck className="h-3 w-3" />
                              ) : (
                                <Check className="h-3 w-3" />
                              )}
                            </span>
                          )}
                          {isSending && <span>• Sending</span>}
                        </div>
                      </div>

                      {isFailed && (
                        <button
                          type="button"
                          onClick={() => sendText(m.message, m.id)}
                          className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-error hover:underline"
                        >
                          <RotateCcw className="h-3 w-3" />
                          Failed • Retry
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            ))
          )}
          <div ref={bottomRef} />
        </div>

        {/* Bottom Quick Replies & Composer */}
        {data?.disabledMessage ? (
          <div className="rounded-xl border border-border bg-bg p-3 text-center text-xs font-medium text-muted">
            {data.disabledMessage}
          </div>
        ) : (
          <div className="space-y-2.5 border-t border-border pt-3">
          {/* Quick-reply chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {QUICK_REPLIES.map((qr) => (
              <button
                key={qr}
                type="button"
                onClick={() => sendText(qr)}
                className="shrink-0 rounded-full border border-border bg-bg px-3 py-1 text-[11px] font-semibold text-text hover:border-primary hover:bg-pinkSoft/40 hover:text-primary transition-colors"
              >
                {qr}
              </button>
            ))}
          </div>

          {/* Emoji Picker Popover */}
          {emojiOpen && (
            <div className="flex items-center gap-2 rounded-xl border border-border bg-bg px-3 py-1.5">
              {QUICK_EMOJIS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setText((prev) => `${prev}${em}`)}
                  className="text-base hover:scale-125 transition-transform"
                >
                  {em}
                </button>
              ))}
            </div>
          )}

          {/* Input Bar */}
          <form onSubmit={handleSubmit} className="flex items-center gap-1.5">
            <button
              type="button"
              disabled
              title="Attachments not supported yet"
              aria-label="Attachments not supported"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-bg text-muted opacity-50 cursor-not-allowed"
            >
              <Paperclip className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setEmojiOpen((v) => !v)}
              aria-label="Toggle emojis"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-bg text-muted hover:text-primary transition-colors"
            >
              <Smile className="h-4 w-4" />
            </button>

            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type a message..."
              className="min-w-0 flex-1 rounded-xl border border-border bg-bg px-3.5 py-2 text-xs text-text placeholder:text-muted focus:border-primary focus:bg-surface focus:outline-none"
            />

            <button
              type="submit"
              disabled={!text.trim()}
              aria-label="Send message"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-white hover:bg-primary-hover disabled:opacity-50 transition-colors"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
        )}
      </div>
    </Drawer>
  );
}
