"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Sparkles, Check, AlertCircle, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { KAIRIS_PROVIDER_LABEL } from "@/lib/ai-models";
import {
  AI_MODELS,
  type AISettings,
  getAISettings,
  saveAISettings,
  clearAISettings,
  getDefaultSettings,
} from "@/lib/ai-settings";

interface AISettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSettingsChange?: (settings: AISettings | null) => void;
}

export function AISettingsModal({
  isOpen,
  onClose,
  onSettingsChange,
}: AISettingsModalProps) {
  const [settings, setSettings] = useState<AISettings>(getDefaultSettings());
  const [testStatus, setTestStatus] = useState<"idle" | "testing" | "success" | "error">("idle");
  const [testError, setTestError] = useState<string>("");

  useEffect(() => {
    const stored = getAISettings();
    if (stored) {
      setSettings(stored);
    }
  }, []);

  const handleSave = () => {
    const newSettings = { ...settings, enabled: true };
    saveAISettings(newSettings);
    onSettingsChange?.(newSettings);
    onClose();
  };

  const handleDisable = () => {
    clearAISettings();
    setSettings(getDefaultSettings());
    onSettingsChange?.(null);
    onClose();
  };

  const testConnection = async () => {
    setTestStatus("testing");
    setTestError("");

    try {
      const response = await fetch("/api/ai-reading", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [{ id: "test", role: "user", parts: [{ type: "text", text: "Say hello in one word." }] }],
          modelId: settings.modelId,
        }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || "Connection failed");
      }

      await response.text();
      setTestStatus("success");
    } catch (error) {
      setTestError(error instanceof Error ? error.message : "Connection failed");
      setTestStatus("error");
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-card/95 border border-primary/20 rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl backdrop-blur-md font-reading ring-1 ring-primary/10"
        >
          <div className="flex items-center justify-between p-6 border-b border-border/80">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-foreground">{KAIRIS_PROVIDER_LABEL}</h2>
                <p className="text-sm text-muted-foreground">Choose depth — used during readings and follow-ups</p>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-5 h-5" />
            </Button>
          </div>

          <div className="p-6 space-y-6">
            <div className="p-4 rounded-lg bg-muted/50 border border-border">
              <h4 className="text-sm font-semibold text-foreground mb-2">How to use</h4>
              <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
                <li>Go to <strong className="text-foreground">Reading</strong></li>
                <li>Choose a spread and draw your cards</li>
                <li>Tap <strong className="text-foreground">AI Insight</strong> in the toolbar</li>
                <li>Ask follow-up questions in the chat</li>
              </ol>
            </div>

            <div className="p-4 rounded-lg bg-primary/10 border border-primary/20">
              <h4 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-primary" />
                Built-in wisdom engine
              </h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {KAIRIS_PROVIDER_LABEL} runs on your server—no Groq, OpenAI, or other AI API keys.
                Interpretations weave your deck&apos;s Tarot and Adinkra layers. Membership still gates
                full AI access for revenue; guests can explore the deck and basic readings.
              </p>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-medium text-foreground">Reading style</label>
              <div className="space-y-2">
                {AI_MODELS.map((model) => (
                  <button
                    key={model.id}
                    type="button"
                    onClick={() => setSettings((prev) => ({ ...prev, modelId: model.id }))}
                    className={`w-full p-4 rounded-lg border text-left transition-all ${
                      settings.modelId === model.id
                        ? "border-primary bg-primary/10"
                        : "border-border bg-background hover:border-primary/50"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-foreground">{model.name}</span>
                      {settings.modelId === model.id && (
                        <Check className="w-4 h-4 text-primary" />
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{model.description}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Button
                variant="outline"
                onClick={testConnection}
                disabled={testStatus === "testing"}
                className="w-full bg-transparent"
              >
                {testStatus === "testing" ? (
                  <>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full mr-2"
                    />
                    Testing…
                  </>
                ) : testStatus === "success" ? (
                  <>
                    <Check className="w-4 h-4 mr-2 text-green-500" />
                    Connection successful
                  </>
                ) : (
                  "Test connection"
                )}
              </Button>
              {testStatus === "error" && (
                <div className="flex items-start gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/20">
                  <AlertCircle className="w-4 h-4 text-destructive mt-0.5" />
                  <p className="text-sm text-destructive">{testError}</p>
                </div>
              )}
              <p className="text-xs text-muted-foreground">
                Test requires a signed-in member account (same as live AI readings).
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between p-6 border-t border-border gap-3">
            {getAISettings()?.enabled && (
              <Button variant="ghost" onClick={handleDisable} className="text-destructive gap-2">
                <Trash2 className="w-4 h-4" />
                Disable AI
              </Button>
            )}
            <div className="flex gap-3 ml-auto">
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                disabled={testStatus === "testing"}
                className="gap-2"
              >
                <Sparkles className="w-4 h-4" />
                Enable AI
              </Button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
