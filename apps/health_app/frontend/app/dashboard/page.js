"use client";
import {useEffect, useState} from "react";

export default function Dashboard() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [editName, setEditName] = useState("");
    const [saving, setSaving] = useState(false);
    const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:4001";

    useEffect(() => {
        fetch(`${BACKEND}/api/auth/session`, {credentials: "include"})
            .then((r) => {
                if (!r.ok) throw new Error("Not authenticated");
                return r.json();
            })
            .then((data) => {
                setUser(data.user);
                setLoading(false);
            })
            .catch(() => {
                window.location.href = "/";
            });
    }, [BACKEND]);

    const handleSave = async () => {
        setSaving(true);
        try {
            const r = await fetch(`${BACKEND}/api/profile`, {
                method: "PUT",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({name: editName}),
                credentials: "include",
            });
            if (r.ok) {
                setUser({...user, name: editName});
                setIsEditing(false);
            } else {
                alert("Failed to update profile");
            }
        } catch (err) {
            alert("Failed to update profile");
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <main className="center">
        <div className="loading">
            <div className="spinner"/>
            <p>Loading...</p></div>
    </main>;

    return (
        <main className="center" style={{minHeight: "calc(100vh - 72px)"}}>
            <div className="card">
                <div style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "8px"
                }}>
                    <span style={{fontSize: "1.5rem"}}>🏥</span>
                    <span className="badge">Active Session</span>
                </div>
                <h1>Health Dashboard</h1>
                <p className="sub">Welcome back to your secure health space, {user?.name}</p>

                <div className="info-grid">
                    <div className="info-item">
                        <div className="label"
                             style={{display: "flex", justifyContent: "space-between", alignItems: "center"}}>
                            Full Name
                            {!isEditing ? (
                                <button
                                    onClick={() => {
                                        setEditName(user?.name);
                                        setIsEditing(true);
                                    }}
                                    style={{
                                        background: "none",
                                        border: "none",
                                        color: "var(--accent)",
                                        cursor: "pointer",
                                        fontSize: "0.85rem"
                                    }}
                                >
                                    ✎ Edit
                                </button>
                            ) : (
                                <div style={{display: "flex", gap: "8px"}}>
                                    <button onClick={() => setIsEditing(false)} disabled={saving} style={{
                                        background: "none",
                                        border: "1px solid var(--border)",
                                        borderRadius: "4px",
                                        padding: "2px 8px",
                                        cursor: "pointer",
                                        fontSize: "0.8rem",
                                        color: "var(--text)"
                                    }}>Cancel
                                    </button>
                                    <button onClick={handleSave} disabled={saving} style={{
                                        background: "var(--accent)",
                                        border: "none",
                                        borderRadius: "4px",
                                        padding: "2px 8px",
                                        cursor: "pointer",
                                        fontSize: "0.8rem",
                                        color: "#000",
                                        fontWeight: "bold"
                                    }}>{saving ? "..." : "Save"}</button>
                                </div>
                            )}
                        </div>
                        <div className="value">
                            {isEditing ? (
                                <input
                                    autoFocus
                                    value={editName}
                                    onChange={(e) => setEditName(e.target.value)}
                                    style={{
                                        width: "100%",
                                        padding: "4px",
                                        background: "var(--bg-secondary)",
                                        border: "1px solid var(--border)",
                                        color: "var(--text)",
                                        borderRadius: "4px",
                                        fontSize: "1rem"
                                    }}
                                />
                            ) : (
                                user?.name
                            )}
                        </div>
                    </div>
                    <div className="info-item">
                        <div className="label">Email Address</div>
                        <div className="value">{user?.email}</div>
                    </div>
                    <div className="info-item">
                        <div className="label">Internal ID</div>
                        <div className="value" style={{fontSize: ".8rem", fontFamily: "monospace"}}>{user?.id}</div>
                    </div>
                </div>

                <div style={{
                    marginTop: "32px",
                    padding: "20px",
                    background: "rgba(34,197,94,0.05)",
                    borderRadius: "8px",
                    border: "1px dashed var(--accent)"
                }}>
                    <h4 style={{color: "var(--accent)", marginBottom: "8px"}}>🚀 SSO is Active</h4>
                    <p style={{fontSize: "0.85rem", color: "var(--muted)", lineHeight: "1.4"}}>
                        You are currently authenticated across all apps in the ecosystem. You can switch to the Social
                        or Fitness apps without signing in again.
                    </p>
                </div>

                <p style={{fontSize: ".85rem", color: "var(--muted)", marginTop: "24px", marginBottom: "8px"}}>Quick
                    Switch:</p>
                <div className="nav-links">
                    <a href="http://localhost:3002" className="nav-link">🌐 Social App</a>
                    <a href="http://localhost:3003" className="nav-link">💪 Fitness App</a>
                </div>
            </div>
        </main>
    );
}
