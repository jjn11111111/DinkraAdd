/** Shown when Supabase cannot send auth email (SMTP not configured). */
export function AuthSmtpHint() {
  return (
    <p className="mt-2 text-xs text-muted-foreground font-normal normal-case leading-snug">
      Operator fix: Supabase Dashboard → Authentication → Emails → set Custom SMTP
      (Resend, Gmail workspace, etc.). See <code className="text-[0.7rem]">SUPABASE_EMAIL_SETUP.md</code> in the
      repo. Until mail works: Authentication → Users → confirm the account manually.
    </p>
  );
}