"use client";
import {Suspense, useState} from "react";
import {useSearchParams} from "next/navigation";

function RegisterForm() {
    const searchParams = useSearchParams();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(false);

    const AUTH_BACKEND = process.env.NEXT_PUBLIC_AUTH_BACKEND_URL || "http://localhost:4000";

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = await fetch(`${AUTH_BACKEND}/register`, {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({name, email, password}),
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.error || "Registration failed");
                setLoading(false);
                return;
            }

            setSuccess(true);
        } catch (err) {
            setError("Network error. Please try again.");
            setLoading(false);
        }
    }

    if (success) {
        return (
            <main className="page-center">
                <div className="card" style={{textAlign: "center"}}>
                    <div className="logo">✓</div>
                    <h1>Account Created</h1>
                    <p className="subtitle">You can now sign in with your credentials.</p>
                    <a href={`/login?${searchParams.toString()}`} className="btn btn-primary"
                       style={{display: "block", textAlign: "center", marginTop: "20px", textDecoration: "none"}}>
                        Go to Sign In
                    </a>
                </div>
            </main>
        );
    }

    return (
        <main className="page-center">
            <div className="card">
                <div className="logo">🔐</div>
                <h1>Create Account</h1>
                <p className="subtitle">Register for SSO access</p>

                {error && <div className="error-msg">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="name">Full Name</label>
                        <input id="name" type="text" value={name} onChange={(e) => setName(e.target.value)}
                               placeholder="Jane Doe" required autoFocus/>
                    </div>
                    <div className="form-group">
                        <label htmlFor="email">Email</label>
                        <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                               placeholder="you@example.com" required/>
                    </div>
                    <div className="form-group">
                        <label htmlFor="password">Password</label>
                        <input id="password" type="password" value={password}
                               onChange={(e) => setPassword(e.target.value)} placeholder="Min 8 characters" required
                               minLength={8}/>
                    </div>
                    <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? "Creating..." : "Create Account"}
                    </button>
                </form>

                <div className="link-row">
                    Already have an account? <a href={`/login?${searchParams.toString()}`}>Sign In</a>
                </div>
            </div>
        </main>
    );
}

export default function RegisterPage() {
    return (
        <Suspense fallback={<main className="page-center"><p>Loading...</p></main>}>
            <RegisterForm/>
        </Suspense>
    );
}
