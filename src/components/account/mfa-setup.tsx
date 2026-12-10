"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { Card, CardBody } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";

export function MfaSetup() {
  const { toast } = useToast();
  const [secret, setSecret] = useState<string | null>(null);
  const [uri, setUri] = useState<string | null>(null);
  const [token, setToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [enabled, setEnabled] = useState(false);

  async function setup() {
    setBusy(true);
    const response = await fetch("/api/v1/me/mfa/setup", { method: "POST" });
    const body = await response.json().catch(() => null);
    setBusy(false);
    if (!response.ok) {
      toast({ tone: "error", title: "Setup failed", description: body?.error?.message });
      return;
    }
    setSecret(body.data.secret);
    setUri(body.data.otpauthUri);
  }

  async function verify() {
    setBusy(true);
    const response = await fetch("/api/v1/me/mfa/verify", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token }),
    });
    const body = await response.json().catch(() => null);
    setBusy(false);
    if (!response.ok) {
      toast({ tone: "error", title: "Verification failed", description: body?.error?.message });
      return;
    }
    setEnabled(true);
    setSecret(null);
    setUri(null);
    setToken("");
    toast({ tone: "success", title: "MFA enabled" });
  }

  async function disable() {
    setBusy(true);
    const response = await fetch("/api/v1/me/mfa/disable", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token }),
    });
    const body = await response.json().catch(() => null);
    setBusy(false);
    if (!response.ok) {
      toast({ tone: "error", title: "Disable failed", description: body?.error?.message });
      return;
    }
    setEnabled(false);
    setToken("");
    toast({ tone: "success", title: "MFA disabled" });
  }

  return (
    <Card>
      <CardBody className="space-y-4">
        {enabled ? (
          <Alert tone="success" title="MFA is enabled">
            Enter a current code to disable it.
          </Alert>
        ) : (
          <Alert tone="note" title="MFA is not enabled">
            Set up an authenticator app, then verify a code.
          </Alert>
        )}

        {!secret ? (
          <Button onClick={() => void setup()} loading={busy} loadingText="Setting up">
            Start setup
          </Button>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-ink-700">
              Add this secret to your authenticator app:
            </p>
            <code className="block rounded-md bg-sand-100 p-3 text-xs break-all">
              {secret}
            </code>
            {uri ? (
              <p className="text-xs text-ink-500 break-all">
                Or use this URI: {uri}
              </p>
            ) : null}
            <Input
              label="Verification code"
              name="token"
              value={token}
              onChange={(event) => setToken(event.target.value)}
              placeholder="123456"
            />
            <Button onClick={() => void verify()} loading={busy} loadingText="Verifying">
              Verify and enable
            </Button>
          </div>
        )}

        {enabled ? (
          <div className="space-y-3 border-t border-sand-200 pt-3">
            <Input
              label="Current code"
              name="disableToken"
              value={token}
              onChange={(event) => setToken(event.target.value)}
              placeholder="123456"
            />
            <Button variant="danger" onClick={() => void disable()} loading={busy} loadingText="Disabling">
              Disable MFA
            </Button>
          </div>
        ) : null}
      </CardBody>
    </Card>
  );
}
