"use client";

import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

export function LoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const result = await signIn("credentials", {
      redirect: false,
      username,
      password,
    });

    if (result?.error) {
      setError("Invalid username or password.");
      setLoading(false);
      return;
    }

    router.push("/dashboard");
    router.refresh();
    setLoading(false);
  };

  const handleGoogle = async () => {
    setLoading(true);
    await signIn("google", { callbackUrl: "/dashboard" });
  };

  return (
    <Card className="w-full max-w-md border border-neutral-200 shadow-xl">
      <CardHeader className="space-y-3">
        <CardTitle>Access EstateFlow</CardTitle>
        <CardDescription>
          Use your operational account to approve listings and bookings.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="username">Username</Label>
            <Input
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="First.Last"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••"
              required
            />
          </div>
          {error && (
            <div className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </div>
          )}
          <Button type="submit" disabled={loading} className="h-11 w-full text-base">
            {loading ? "Signing in..." : "Continue"}
          </Button>
        </form>
        <div className="space-y-3">
          <Separator className="my-6" />
          <Button
            variant="outline"
            className="h-11 w-full"
            onClick={handleGoogle}
            disabled={loading}
          >
            Continue with Google
          </Button>
        </div>
      </CardContent>
      <CardFooter className="flex-col gap-2 text-xs text-muted-foreground">
        <p>Need access? Contact your portfolio operator or email concierge@estateflow.com.</p>
        <p>By continuing you agree to our acceptable use and privacy guidelines.</p>
      </CardFooter>
    </Card>
  );
}

