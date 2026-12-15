"use client";

import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StudioCodeEntry } from "@/components/studio-code-entry";
import { SITE_NAME } from "@/lib/site-brand";

export default function StudioPage() {
  return (
    <div className="min-h-screen bg-background px-6 py-16">
      <div className="max-w-md mx-auto space-y-8 text-center">
        <Sparkles className="w-10 h-10 text-primary mx-auto" />
        <h1 className="text-3xl font-bold text-gold-gradient">{SITE_NAME} Studio</h1>
        <p className="text-sm text-muted-foreground font-serif">
          Full spreads, no daily cap — for builders and owners with an all-access code.
        </p>
        <StudioCodeEntry />
        <div className="flex flex-col gap-3">
          <Link href="/reading">
            <Button className="w-full gap-2">
              Open readings
              <ArrowLeft className="w-4 h-4 rotate-180" />
            </Button>
          </Link>
          <Link href="/portal">
            <Button variant="outline" className="w-full bg-transparent">
              Portal
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}