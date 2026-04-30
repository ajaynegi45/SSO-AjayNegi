"use client";
import {useEffect, useState} from "react";

export default function Home() {
    const [user, setUser] = useState(null);
    const [checking, setChecking] = useState(true);
    const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:4003";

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
                <div className="badge" style={{marginBottom: "20px"}}>Active Community</div>
                <h1>Elevate Your Fitness <br/>with Unified Access.</h1>
                <p>Track your workouts, set goals, and join challenges. Your fitness journey is now part of our secure
                    SSO ecosystem.</p>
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
                    <h2 style={{fontSize: "2rem", marginBottom: "12px"}}>Train Smarter</h2>
                    <p style={{color: "var(--muted)"}}>Your data is synchronized across all health and wellness
                        apps.</p>
                </div>

                <div className="grid">
                    <div className="feat-card">
                        <div className="icon">🏃‍♂️</div>
                        <h3>Track Everything</h3>
                        <p>From daily steps to intense cardio, your performance metrics are stored securely in your
                            unified profile.</p>
                    </div>
                    <div className="feat-card">
                        <div className="icon">🥗</div>
                        <h3>Nutrition Sync</h3>
                        <p>Connect your diet plan with your health records automatically via our secure OIDC data
                            exchange.</p>
                    </div>
                    <div className="feat-card">
                        <div className="icon">📊</div>
                        <h3>Unified Stats</h3>
                        <p>View your progress across Fitness, Social, and Health apps in one comprehensive
                            dashboard.</p>
                    </div>
                </div>
            </section>

            <footer style={{padding: "40px 24px", textAlign: "center", color: "var(--muted)", fontSize: "0.85rem"}}>
                © 2026 Fitness App. All rights reserved. Powered by OIDC SSO.
            </footer>
        </div>
    );
}
