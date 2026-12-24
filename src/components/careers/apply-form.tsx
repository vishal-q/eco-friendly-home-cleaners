"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox, Input, Textarea } from "@/components/ui/input";

export function ApplyForm({ jobSlug, jobTitle }: { jobSlug: string; jobTitle: string }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [failure, setFailure] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const formData = new FormData(formElement);
    formData.set("jobSlug", jobSlug);

    const fullName = String(formData.get("fullName") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const resume = formData.get("resume");
    const next: Record<string, string> = {};
    if (fullName.length < 2) next.fullName = "Enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) next.email = "Enter a valid email address.";
    if (!(resume instanceof File) || resume.size === 0) next.resume = "Attach your CV.";
    if (!formData.get("consent")) next.consent = "Please accept the privacy notice.";
    setErrors(next);
    setFailure(null);
    if (Object.keys(next).length > 0) return;

    setSending(true);
    try {
      const response = await fetch("/api/v1/careers/apply", {
        method: "POST",
        body: formData,
      });
      const body = await response.json().catch(() => null);
      if (!response.ok) {
        setErrors(body?.error?.fields ?? {});
        setFailure(body?.error?.message ?? "Your application was not sent. Try again.");
        return;
      }
      setSubmitted(true);
      formElement.reset();
    } catch {
      setFailure("Your application was not sent. Check your connection and try again.");
    } finally {
      setSending(false);
    }
  }

  if (submitted) {
    return (
      <Alert tone="success" title="Application received">
        Thank you for applying for {jobTitle}. Our team will review your application
        and contact you at the email address you gave.
      </Alert>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Full name" name="fullName" autoComplete="name" error={errors.fullName} required />
        <Input label="Email address" name="email" type="email" autoComplete="email" error={errors.email} required />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Phone number" name="phone" type="tel" autoComplete="tel" hint="Optional" error={errors.phone} />
        <div>
          <label htmlFor="resume" className="mb-1.5 block text-sm font-medium text-ink-800">
            Resume / CV (PDF or DOCX, max 5 MB)
          </label>
          <input
            id="resume"
            name="resume"
            type="file"
            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            required
            aria-invalid={errors.resume ? true : undefined}
            aria-describedby={errors.resume ? "resume-error" : undefined}
            className="block w-full rounded-lg border border-sand-300 bg-white px-3 py-2 text-sm text-ink-900 file:mr-3 file:rounded-md file:border-0 file:bg-forest-900 file:px-3 file:py-1.5 file:text-xs file:text-white"
          />
          {errors.resume ? (
            <p id="resume-error" className="mt-1 text-xs text-danger-600">{errors.resume}</p>
          ) : null}
        </div>
      </div>
      <Textarea
        label="Cover note"
        name="coverLetter"
        rows={5}
        hint="Optional. Tell us why you are a good fit."
        error={errors.coverLetter}
      />
      <Checkbox
        name="consent"
        label="I agree that Renvyora may store and review my application for this role."
        error={errors.consent}
      />
      <Button type="submit" loading={sending} loadingText="Sending application" leftIcon={<Send className="size-4" aria-hidden="true" />}>
        Submit application
      </Button>
      {failure ? (
        <Alert tone="danger" title="Application not sent">{failure}</Alert>
      ) : null}
    </form>
  );
}
