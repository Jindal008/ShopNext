import React, { createContext, useState, useEffect, useCallback } from 'react'

export const AuthContext = createContext();

const getStoredUser = () => {
    try {
        const storedUser = localStorage.getItem('userInfo');
        return storedUser ? JSON.parse(storedUser) : null;
    } catch {
        return null;
    }
};

// Helper function to check if JWT token is expired on the client-side
const isTokenExpired = (token) => {
    if (!token) return true;
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        return payload.exp * 1000 < Date.now();
    } catch {
        return true;
    }
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(getStoredUser);

    const login = (userdata) => {
        setUser(userdata);
        localStorage.setItem('userInfo', JSON.stringify(userdata));
        if (userdata?.token) {
            localStorage.setItem('token', userdata.token);
        } else {
            localStorage.removeItem('token');
        }
    };

    const logout = useCallback(() => {
        setUser(null);
        localStorage.removeItem('userInfo');
        localStorage.removeItem('token');
    }, []);

    const refreshUser = useCallback(async () => {
        try {
            const token = localStorage.getItem('token');
            
            // 1. Client-side check: If token is missing or expired, log out immediately
            if (!token || isTokenExpired(token)) {
                if (token) logout();
                return;
            }

            const res = await fetch('/api/auth/profile', {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (res.ok) {
                const data = await res.json();
                setUser((prev) => {
                    const updated = { ...prev, ...data };
                    localStorage.setItem('userInfo', JSON.stringify(updated));
                    return updated;
                });
            } else if (res.status === 401) {
                // 2. Server-side check: If server returns 401 Unauthorized, log out automatically
                logout();
            }
        } catch (error) {
            console.error("Failed to refresh user details:", error);
        }
    }, [logout]);

    useEffect(() => {
        refreshUser();
    }, [refreshUser]);

    return (
        <AuthContext.Provider value={{ user, login, logout, refreshUser }}>
            {children}
        </AuthContext.Provider>
    );
};


