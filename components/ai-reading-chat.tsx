"use client";

import React from "react"

import { useState, useRef, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import {
  Send,
  Sparkles,
  X,
  Maximize2,
  Minimize2,
  Settings,
  MessageCircle,
  BookOpen,
  Save,
  Check,
  Sprout,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  type AISettings,
  getAISettings,
  getModelById,
  DEFAULT_MODEL_ID,
} from "@/lib/ai-settings";
import { AISettingsModal } from "./ai-settings-modal";
import type { DrawnCard } from "@/lib/card-data";
import { getGuidebookEntry } from "@/lib/guidebook-data";
import { getReadingContext } from "@/lib/ai-wisdom-prompt";
import { KAIRIS_PROVIDER_LABEL, KAIRIS_UNAVAILABLE_HINT } from "@/lib/ai-models";
import {
  buildLocalBibleContextBlock,
  hasImportedBundledFieldBibleSeed,
  importBundledFieldBibleSeed,
  importLocalBibleSeed,
  loadLocalBibleProfile,
  recordLifeWitness,
} from "@/lib/local-bible";

interface AIReadingChatProps {
  cards: DrawnCard[];
  positions: { name: string; description: string }[];
  spreadName: string;
  isVisible: boolean;
  onClose: () => void;
  autoInterpret?: boolean; // Automatically request interpretation when opened
  readingId?: string; // If provided, allows saving AI interpretation to database
  /** Notifies parent when user saves or disables AI in settings (keeps Reading page UI in sync). */
  onAISettingsChange?: (settings: AISettings | null) => void;
}

export function AIReadingChat({
  cards,
  positions,
  spreadName,
  isVisible,
  onClose,
  autoInterpret = false,
  readingId,
  onAISettingsChange,
}: AIReadingChatProps) {
  const [aiSettings, setAISettings] = useState<AISettings | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [apiError, setApiError] = useState<string | null>(null);
  const [calibrationTick, setCalibrationTick] = useState(0);
  const [seedNotice, setSeedNotice] = useState<string | null>(null);
  const seedFileRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const setApiErrorRef = useRef(setApiError);
  setApiErrorRef.current = setApiError;

  // Function to save AI interpretation to database
  const saveInterpretation = async () => {
    if (!readingId || messages.length === 0) return;
    
    // Extract all assistant messages as the interpretation
    const interpretation = messages
      .filter(m => m.role === "assistant")
      .map(m => m.parts.filter(p => p.type === "text").map(p => (p as { type: "text"; text: string }).text).join(""))
      .join("\n\n---\n\n");
    
    if (!interpretation.trim()) return;
    
    setSaveStatus("saving");
    
    try {
      const response = await fetch("/api/readings/save-interpretation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ readingId, interpretation }),
      });
      
      if (response.ok) {
        setSaveStatus("saved");
        setTimeout(() => setSaveStatus("idle"), 3000);
      } else {
        setSaveStatus("idle");
      }
    } catch {
      setSaveStatus("idle");
    }
  };

  // Load AI settings on mount
  useEffect(() => {
    setAISettings(getAISettings());
  }, []);

  // Build comprehensive reading context for the AI using the wisdom prompt helper
  const buildReadingContext = () => {
    if (cards.length === 0) return "";

    // Get guidebook entries for each card
    const guidebookEntries = cards.map(card => {
      const entry = getGuidebookEntry(card.id);
      return entry ? {
        lightAspect: entry.lightAspect,
        shadowAspect: entry.shadowAspect,
        fullDescription: entry.fullDescription,
        inReadings: entry.inReadings,
      } : null;
    });

    // Use the enhanced context builder from the wisdom prompt
    return getReadingContext(
      spreadName,
      cards.map(card => ({
        name: card.name,
        polarity: card.polarity,
        adinkraSymbol: card.adinkraSymbol,
        adinkraMeaning: card.adinkraMeaning,
        suit: card.suit,
        keywords: card.keywords,
        polarityKeywords: card.polarityKeywords,
        fusedInterpretation: card.fusedInterpretation,
        element: card.element,
        celestialBody: card.celestialBody,
        zodiacSign: card.zodiacSign,
        numerology: card.numerology,
        number: card.number,
      })),
      positions,
      guidebookEntries
    );
  };

  // Ref for current request body - prepareSendMessagesRequest needs latest values (avoids stale closure)
  const requestBodyRef = useRef<{
    modelId: string;
    readingContext: string;
    localBibleContext: string;
  }>({
    modelId: DEFAULT_MODEL_ID,
    readingContext: "",
    localBibleContext: "",
  });
  requestBodyRef.current = {
    modelId: aiSettings?.modelId || DEFAULT_MODEL_ID,
    readingContext: buildReadingContext(),
    localBibleContext: buildLocalBibleContextBlock(),
  };

  const witnessCount = useMemo(() => {
    void calibrationTick;
    return loadLocalBibleProfile().witnesses.length;
  }, [calibrationTick, isVisible]);

  const bundledSeedImported = useMemo(() => {
    void calibrationTick;
    return hasImportedBundledFieldBibleSeed();
  }, [calibrationTick, isVisible]);

  const applySeedImportResult = (result: ReturnType<typeof importBundledFieldBibleSeed>) => {
    if (!result.ok) {
      setSeedNotice(result.error);
      return;
    }
    if (result.skipped) {
      setSeedNotice("Field bible seed already on this device.");
    } else {
      setSeedNotice(
        `Imported ${result.seedId} (+${result.addedWitnesses} template witness${result.addedWitnesses === 1 ? "" : "es"}).`,
      );
    }
    setCalibrationTick((t) => t + 1);
    requestBodyRef.current.localBibleContext = buildLocalBibleContextBlock();
  };

  const handleImportBundledSeed = () => {
    applySeedImportResult(importBundledFieldBibleSeed("merge"));
  };

  const handleSeedFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === "string" ? reader.result : "";
      try {
        applySeedImportResult(importLocalBibleSeed(text, "merge"));
      } catch {
        setSeedNotice("Could not parse seed JSON.");
      }
    };
    reader.readAsText(file);
  };

  const noteLifeEventFromChat = (text: string) => {
    const witness = recordLifeWitness({
      excerpt: text,
      spreadName,
      cardIds: cards.map((c) => c.id),
      readingId,
      source: "chat",
    });
    if (witness) setCalibrationTick((t) => t + 1);
  };

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/ai-reading",
        fetch: async (input, init) => {
          try {
            const res = await fetch(input, {
              ...init,
              credentials: "same-origin",
            });
            if (!res.ok) {
              const text = await res.text();
              let msg = res.statusText || `Request failed (${res.status})`;
              try {
                const data = JSON.parse(text) as { error?: string };
                if (typeof data?.error === "string") msg = data.error;
              } catch {
                if (text?.trim()) msg = text.slice(0, 280);
              }
              setApiErrorRef.current(msg);
              throw new Error(msg);
            }
            setApiErrorRef.current(null);
            return res;
          } catch (e) {
            const raw = e instanceof Error ? e.message : String(e);
            const lower = raw.toLowerCase();
            if (
              lower.includes("failed to fetch") ||
              lower.includes("load failed") ||
              lower.includes("networkerror") ||
              (e instanceof Error && e.name === "AbortError")
            ) {
              const hint = `${KAIRIS_UNAVAILABLE_HINT} Disable ad blockers and check your connection.`;
              setApiErrorRef.current(hint);
              throw new Error(hint);
            }
            setApiErrorRef.current(raw);
            throw e instanceof Error ? e : new Error(raw);
          }
        },
        // AI SDK v6 only JSON-stringifies `body`; `messages` must live inside it.
        prepareSendMessagesRequest: ({ body, messages }) => ({
          body: {
            ...body,
            messages,
            modelId: requestBodyRef.current.modelId,
            readingContext: requestBodyRef.current.readingContext,
            localBibleContext: requestBodyRef.current.localBibleContext,
          },
        }),
      }),
    [] // Ref provides current values; transport never needs recreation
  );

  const { messages, sendMessage, status, setMessages, error } = useChat({
    transport,
  });

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Auto-interpret when opened with autoInterpret flag and no messages yet
  const hasAutoInterpreted = useRef(false);
  useEffect(() => {
    if (
      autoInterpret &&
      isVisible &&
      aiSettings?.enabled &&
      cards.length > 0 &&
      messages.length === 0 &&
      status === "ready" &&
      !hasAutoInterpreted.current
    ) {
      hasAutoInterpreted.current = true;
      sendMessage({
        text: "Please interpret this spread—each position, the Adinkra layer, and how the cards speak together.",
      });
    }
  }, [autoInterpret, isVisible, aiSettings?.enabled, cards.length, messages.length, status, sendMessage]);

  // Reset auto-interpret flag when chat is closed
  useEffect(() => {
    if (!isVisible) {
      hasAutoInterpreted.current = false;
    }
  }, [isVisible]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || !aiSettings?.enabled || status !== "ready") return;
    setApiError(null);
    const text = inputValue.trim();
    noteLifeEventFromChat(text);
    sendMessage({ text });
    setInputValue("");
  };

  const handleQuickPrompt = (prompt: string) => {
    if (!aiSettings?.enabled || status !== "ready") return;
    setApiError(null);
    noteLifeEventFromChat(prompt);
    sendMessage({ text: prompt });
  };

  const selectedModel = aiSettings ? getModelById(aiSettings.modelId) : null;

  const aiErrRaw =
    apiError ??
    (error && typeof error === "object" && error !== null && "message" in error
      ? String((error as { message?: string }).message)
      : error != null
        ? String(error)
        : "");
  const aiErrDetail = aiErrRaw;

  if (!isVisible) return null;

  return (
    <>
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          className={`fixed z-40 bg-card/95 border border-primary/20 rounded-xl shadow-2xl overflow-hidden flex flex-col font-reading backdrop-blur-md ring-1 ring-primary/10 ${
            isExpanded
              ? "inset-4 md:inset-8"
              : "bottom-4 right-4 w-[95vw] max-w-md h-[70vh] max-h-[600px]"
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-border bg-card/80 backdrop-blur">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground text-sm">{KAIRIS_PROVIDER_LABEL}</h3>
                <p className="text-xs text-muted-foreground">
                  {aiSettings?.enabled && selectedModel
                    ? `${selectedModel.name} — spread + life calibration`
                    : "Chat about your reading"}
                </p>
                {witnessCount > 0 ? (
                  <p className="text-[10px] text-primary/80 font-serif mt-0.5">
                    Local bible: {witnessCount} life witness{witnessCount === 1 ? "" : "es"} on this device
                  </p>
                ) : (
                  <p className="text-[10px] text-muted-foreground font-serif mt-0.5">
                    Share what happened in real life—or import the field bible seed
                  </p>
                )}
                {seedNotice ? (
                  <p className="text-[10px] text-primary/90 font-serif mt-0.5">{seedNotice}</p>
                ) : null}
              </div>
            </div>
            <div className="flex items-center gap-1">
              <input
                ref={seedFileRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={handleSeedFileChange}
              />
              <Button
                variant="ghost"
                size="icon"
                onClick={handleImportBundledSeed}
                className="h-8 w-8"
                title={
                  bundledSeedImported
                    ? "Field bible seed merged (tap to ensure import)"
                    : "Import field bible seed (Living Ten Worlds)"
                }
              >
                <Sprout className={`w-4 h-4 ${bundledSeedImported ? "text-primary" : ""}`} />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => seedFileRef.current?.click()}
                className="h-8 w-8"
                title="Import local bible seed from JSON file"
              >
                <BookOpen className="w-4 h-4" />
              </Button>
              {/* Save button - only show when there are messages and a reading ID */}
              {readingId && messages.some(m => m.role === "assistant") && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={saveInterpretation}
                  disabled={saveStatus === "saving"}
                  className="h-8 w-8"
                  title="Save interpretation to reading"
                >
                  {saveStatus === "saved" ? (
                    <Check className="w-4 h-4 text-green-500" />
                  ) : saveStatus === "saving" ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full"
                    />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowSettings(true)}
                className="h-8 w-8"
              >
                <Settings className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsExpanded(!isExpanded)}
                className="h-8 w-8"
              >
                {isExpanded ? (
                  <Minimize2 className="w-4 h-4" />
                ) : (
                  <Maximize2 className="w-4 h-4" />
                )}
              </Button>
              <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8">
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Content */}
          {!aiSettings?.enabled ? (
            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <Sparkles className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Enable AI Interpretations
              </h3>
              <p className="text-sm text-muted-foreground mb-6 max-w-xs">
                {KAIRIS_PROVIDER_LABEL} weaves Tarot and Adinkra wisdom from your spread—no external AI key required.
              </p>
              <Button onClick={() => setShowSettings(true)} className="gap-2">
                <Sparkles className="w-4 h-4" />
                Enable AI
              </Button>
            </div>
          ) : (
            <>
              {/* API error banner - show when SDK reports error or our fetch got !res.ok */}
              {(error || apiError) && (
                <div className="mx-4 mt-3 p-3 rounded-lg bg-destructive/10 border border-destructive/20 flex flex-col gap-2">
                  <p className="text-sm text-destructive font-medium">AI request failed</p>
                  <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-wrap">
                    {aiErrDetail}
                  </p>
                </div>
              )}

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.length === 0 ? (
                  <div className="text-center py-8">
                    <MessageCircle className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
                    <p className="text-sm text-muted-foreground mb-4">
                      Ask about your reading or use a prompt below
                    </p>
                    <div className="flex flex-wrap gap-2 justify-center">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          handleQuickPrompt(
                            "Please give me a comprehensive interpretation of this spread, weaving together the Tarot meanings and Adinkra wisdom."
                          )
                        }
                        className="text-xs"
                      >
                        <BookOpen className="w-3 h-3 mr-1" />
                        Full Interpretation
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          handleQuickPrompt(
                            "What is the overall message or theme of this reading?"
                          )
                        }
                        className="text-xs"
                      >
                        Overall Theme
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          handleQuickPrompt(
                            "What reflection questions should I sit with based on this reading?"
                          )
                        }
                        className="text-xs"
                      >
                        Reflection Prompts
                      </Button>
                    </div>
                  </div>
                ) : (
                  messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${
                        message.role === "user" ? "justify-end" : "justify-start"
                      }`}
                    >
                      <div
                        className={`max-w-[85%] p-3 rounded-xl ${
                          message.role === "user"
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-foreground"
                        }`}
                      >
                        {message.parts.map((part, idx) =>
                          part.type === "text" ? (
                            <p
                              key={idx}
                              className="text-sm whitespace-pre-wrap leading-relaxed"
                            >
                              {part.text}
                            </p>
                          ) : null
                        )}
                      </div>
                    </div>
                  ))
                )}
                {status === "streaming" && (
                  <div className="flex justify-start">
                    <div className="bg-muted p-3 rounded-xl">
                      <motion.div
                        className="flex gap-1"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                      >
                        {[0, 1, 2].map((i) => (
                          <motion.div
                            key={i}
                            className="w-2 h-2 bg-primary rounded-full"
                            animate={{ y: [0, -4, 0] }}
                            transition={{
                              duration: 0.6,
                              repeat: Infinity,
                              delay: i * 0.1,
                            }}
                          />
                        ))}
                      </motion.div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <form
                onSubmit={handleSubmit}
                className="p-4 border-t border-border bg-card/80 backdrop-blur"
              >
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="Ask about your reading..."
                    disabled={!aiSettings?.enabled || status !== "ready"}
                    className="flex-1 p-3 rounded-lg border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                  />
                  <Button
                    type="submit"
                    disabled={!inputValue.trim() || !aiSettings?.enabled || status !== "ready"}
                    className="px-4"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </form>
            </>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Settings Modal */}
      <AISettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        onSettingsChange={(newSettings) => {
          setAISettings(newSettings);
          setMessages([]);
          onAISettingsChange?.(newSettings);
        }}
      />
    </>
  );
}
