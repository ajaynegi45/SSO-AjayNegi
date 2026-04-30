"use client";
import {useEffect, useState} from "react";

export default function Navbar() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:4003";

    useEffect(() => {
        fetch(`${BACKEND}/api/auth/session`, {credentials: "include"})
            .then((r) => r.ok ? r.json() : null)
            .then((data) => {
                if (data?.authenticated) setUser(data.user);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, [BACKEND]);

    async function handleLogout() {
        try {
            const res = await fetch(`${BACKEND}/api/auth/logout`, {method: "POST", credentials: "include"});
            const data = await res.json();
            if (data.logoutUrl) window.location.href = data.logoutUrl;
            else window.location.href = "/";
        } catch {
            window.location.href = "/";
        }
    }

    return (
        <nav className="navbar">
            <div className="nav-container">
                <a href="/" className="nav-brand">
                    <span>💪</span> Fitness App
                </a>

                <div className="nav-actions">
                    {!loading && (
                        <>
                            {user ? (
                                <>
                                    <a href="/dashboard" className="user-pill"
                                       style={{textDecoration: "none", cursor: "pointer"}}>
                                        <div className="user-avatar"
                                             style={{background: "var(--accent)", color: "#000"}}>
                                            {user.name?.[0]?.toUpperCase() || "U"}
                                        </div>
                                        <span style={{color: "var(--text)", fontWeight: "500"}}>{user.name}</span>
                                    </a>
                                    <button onClick={handleLogout} className="btn btn-outline btn-sm"
                                            style={{padding: "6px 12px", fontSize: "0.75rem"}}>
                                        Sign Out
                                    </button>
                                </>
                            ) : (
                                <a href={`${BACKEND}/api/auth/login`} className="btn btn-primary btn-sm">
                                    Sign In
                                </a>
                            )}
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
}
