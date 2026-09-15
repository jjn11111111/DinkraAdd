"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Sparkles, Check, AlertCircle, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { KAIRIS_PROVIDER_LABEL } from "@/lib/ai-models";
import { KAIRIS_ONE_LINER } from "@/lib/site-brand";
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
    if (stored) setSettings(stored);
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
          messages: [{ id: "test", role: "user", parts: [{ type: "text", text: "Hello" }] }],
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
            <div>
              <h2 className="text-xl font-bold text-foreground">{KAIRIS_PROVIDER_LABEL}</h2>
              <p className="text-sm text-muted-foreground mt-1">{KAIRIS_ONE_LINER}</p>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-5 h-5" />
            </Button>
          </div>

          <div className="p-6 space-y-5">
            <p className="text-sm text-muted-foreground">
              In a reading, draw cards → tap <strong className="text-foreground">AI Insight</strong> → ask follow-ups here.
            </p>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Depth</label>
              {AI_MODELS.map((model) => (
                <button
                  key={model.id}
                  type="button"
                  onClick={() => setSettings((prev) => ({ ...prev, modelId: model.id }))}
                  className={`w-full p-3 rounded-lg border text-left transition-all ${
                    settings.modelId === model.id
                      ? "border-primary bg-primary/10"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-foreground">{model.name}</span>
                    {settings.modelId === model.id && <Check className="w-4 h-4 text-primary" />}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{model.description}</p>
                </button>
              ))}
            </div>

            <Button
              variant="outline"
              onClick={testConnection}
              disabled={testStatus === "testing"}
              className="w-full bg-transparent"
            >
              {testStatus === "testing" ? "Testing…" : testStatus === "success" ? "Connected" : "Test (member sign-in required)"}
            </Button>
            {testStatus === "error" && (
              <div className="flex items-start gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/20">
                <AlertCircle className="w-4 h-4 text-destructive mt-0.5 shrink-0" />
                <p className="text-sm text-destructive">{testError}</p>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between p-6 border-t border-border gap-3">
            {getAISettings()?.enabled && (
              <Button variant="ghost" onClick={handleDisable} className="text-destructive gap-2">
                <Trash2 className="w-4 h-4" />
                Disable
              </Button>
            )}
            <div className="flex gap-3 ml-auto">
              <Button variant="outline" onClick={onClose}>Cancel</Button>
              <Button onClick={handleSave} className="gap-2">
                <Sparkles className="w-4 h-4" />
                Enable
              </Button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
