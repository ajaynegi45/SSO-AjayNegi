"use client";
import {useEffect, useState} from "react";

export default function Dashboard() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [editName, setEditName] = useState("");
    const [saving, setSaving] = useState(false);
    const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:4003";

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

    async function handleLogout() {
        try {
            const res = await fetch(`${BACKEND}/api/auth/logout`, {method: "POST", credentials: "include"});
            const data = await res.json();
            if (data.logoutUrl) window.location.href = data.logoutUrl;
        } catch {
            window.location.href = "/";
        }
    }

    if (loading) return <main className="center">
        <div className="loading">
            <div className="spinner"/>
            <p>Loading...</p></div>
    </main>;

    return (
        <main className="center">
            <div className="card">
                <div style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "8px"
                }}>
                    <span style={{fontSize: "1.5rem"}}>💪</span>
                    <span className="badge">Authenticated</span>
                </div>
                <h1>Fitness Dashboard</h1>
                <p className="sub">Welcome back, {user?.name}</p>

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
                        <div className="label">User ID</div>
                        <div className="value" style={{fontSize: ".8rem", fontFamily: "monospace"}}>{user?.id}</div>
                    </div>
                </div>

                <p style={{fontSize: ".85rem", color: "var(--muted)", marginTop: "24px", marginBottom: "8px"}}>Navigate
                    to other apps (SSO):</p>
                <div className="nav-links">
                    <a href="http://localhost:3001" className="nav-link">🏥 Health App</a>
                    <a href="http://localhost:3002" className="nav-link">🌐 Social App</a>
                </div>

                <button onClick={handleLogout} className="btn btn-outline" style={{marginTop: "24px"}}>Sign Out</button>
            </div>
        </main>
    );
}
