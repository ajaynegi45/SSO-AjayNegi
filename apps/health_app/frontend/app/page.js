"use client";
import {useEffect, useState} from "react";

export default function Home() {
    const [user, setUser] = useState(null);
    const [checking, setChecking] = useState(true);
    const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:4001";

    useEffect(() => {
        fetch(`${BACKEND}/api/auth/session`, {credentials: "include"})
            .then((r) => r.ok ? r.json() : null)
            .then((data) => {
                if (data?.authenticated) setUser(data.user);
                setChecking(false);
            })
            .catch(() => setChecking(false));
    }, [BACKEND]);

    if (checking) return <main className="center">
        <div className="loading">
            <div className="spinner"/>
            <p>Checking session...</p></div>
    </main>;

    return (
        <div style={{minHeight: "100vh"}}>
            <section className="hero">
                <div className="badge" style={{marginBottom: "20px"}}>Version 1.0 Live</div>
                <h1>Your Health Data, <br/>Secured with SSO.</h1>
                <p>Access your medical records, appointments, and prescriptions across all our platforms with a single,
                    secure login.</p>
                <div className="nav-actions" style={{justifyContent: "center"}}>
                    {user ? (
                        <a href="/dashboard" className="btn btn-primary" style={{width: "auto", padding: "16px 32px"}}>
                            Go to Dashboard
                        </a>
                    ) : (
                        <a href={`${BACKEND}/api/auth/login`} className="btn btn-primary"
                           style={{width: "auto", padding: "16px 32px"}}>
                            Get Started with SSO
                        </a>
                    )}
                </div>
            </section>

            <section className="section">
                <div style={{textAlign: "center", marginBottom: "48px"}}>
                    <h2 style={{fontSize: "2rem", marginBottom: "12px"}}>Why use our SSO?</h2>
                    <p style={{color: "var(--muted)"}}>Seamlessly integrated across our entire health and fitness
                        ecosystem.</p>
                </div>

                <div className="grid">
                    <div className="feat-card">
                        <div className="icon">🔒</div>
                        <h3>One-Click Security</h3>
                        <p>Our OIDC-compliant system ensures your data stays private with state-of-the-art encryption
                            and PKCE flow.</p>
                    </div>
                    <div className="feat-card">
                        <div className="icon">⚡</div>
                        <h3>Instant Access</h3>
                        <p>No more remembered passwords for every app. Login once and access Health, Social, and Fitness
                            instantly.</p>
                    </div>
                    <div className="feat-card">
                        <div className="icon">🛡️</div>
                        <h3>Privacy First</h3>
                        <p>You control what data is shared between applications. Your health records are never exposed
                            without your consent.</p>
                    </div>
                </div>
            </section>

            <section className="section" style={{
                background: "var(--card)",
                borderTop: "1px solid var(--border)",
                borderBottom: "1px solid var(--border)"
            }}>
                <div className="center" style={{minHeight: "auto", padding: "60px 0"}}>
                    <div style={{maxWidth: "600px", textAlign: "center"}}>
                        <h2 style={{fontSize: "2rem", marginBottom: "16px"}}>Ready to join?</h2>
                        <p style={{color: "var(--muted)", marginBottom: "32px"}}>Join thousands of users who trust our
                            platform for their health and wellness journey.</p>
                        <a href={`${BACKEND}/api/auth/login`} className="btn btn-primary" style={{width: "auto"}}>
                            Create your SSO Account
                        </a>
                    </div>
                </div>
            </section>

            <footer style={{padding: "40px 24px", textAlign: "center", color: "var(--muted)", fontSize: "0.85rem"}}>
                © 2026 Health App. All rights reserved. Powered by OIDC SSO.
            </footer>
        </div>
    );
}
