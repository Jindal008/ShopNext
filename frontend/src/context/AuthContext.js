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

    const logout = () => {
        setUser(null);
        localStorage.removeItem('userInfo');
        localStorage.removeItem('token');
    };

    const refreshUser = useCallback(async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) return;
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
            }
        } catch (error) {
            console.error("Failed to refresh user details:", error);
        }
    }, []);

    useEffect(() => {
        refreshUser();
    }, [refreshUser]);

    return (
        <AuthContext.Provider value={{ user, login, logout, refreshUser }}>
            {children}
        </AuthContext.Provider>
    );
};

