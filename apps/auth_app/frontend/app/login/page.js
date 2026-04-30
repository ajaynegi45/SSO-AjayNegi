"use client";

import {Suspense, useState} from "react";
import {useSearchParams} from "next/navigation";

function LoginForm() {
    const searchParams = useSearchParams();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const AUTH_BACKEND = process.env.NEXT_PUBLIC_AUTH_BACKEND_URL || "http://localhost:4000";

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            // Forward all authorize params as query string to the login endpoint
            const params = new URLSearchParams();
            for (const [key, value] of searchParams.entries()) {
                params.set(key, value);
            }

            const response = await fetch(`${AUTH_BACKEND}/login?${params.toString()}`, {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                credentials: "include",
                body: JSON.stringify({email, password}),
                redirect: "manual",
            });

            if (response.type === "opaqueredirect" || response.status === 302 || response.status === 0) {
                // The server wants to redirect — we need to follow it via the browser
                // Re-submit as a form to allow the browser to follow the redirect
                const form = document.createElement("form");
                form.method = "POST";
                form.action = `${AUTH_BACKEND}/login?${params.toString()}`;

                const emailInput = document.createElement("input");
                emailInput.type = "hidden";
                emailInput.name = "email";
                emailInput.value = email;
                form.appendChild(emailInput);

                const passInput = document.createElement("input");
                passInput.type = "hidden";
                passInput.name = "password";
                passInput.value = password;
                form.appendChild(passInput);

                document.body.appendChild(form);
                form.submit();
                return;
            }

            if (!response.ok) {
                const data = await response.json();
                setError(data.error || "Login failed");
                setLoading(false);

            }
        } catch (err) {
            setError("Network error. Please try again.");
            setLoading(false);
        }
    }

    return (
        <main className="page-center">
            <div className="card">
                <div className="logo">🔐</div>
                <h1>Sign In</h1>
                <p className="subtitle">Sign in to continue to your application</p>

                {error && <div className="error-msg">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="email">Email</label>
                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@example.com"
                            required
                            autoFocus
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Password</label>
                        <input
                            id="password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            required
                            minLength={8}
                        />
                    </div>

                    <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? "Signing in..." : "Sign In"}
                    </button>
                </form>

                <div className="link-row">
                    Don&apos;t have an account? <a href={`/register?${searchParams.toString()}`}>Register</a>
                </div>
            </div>
        </main>
    );
}

export default function LoginPage() {
    return (
        <Suspense fallback={<main className="page-center"><p>Loading...</p></main>}>
            <LoginForm/>
        </Suspense>
    );
}
