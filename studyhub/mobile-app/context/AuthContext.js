import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);

    // Restore session from storage on app start
    useEffect(() => {
        (async () => {
            try {
                const [storedToken, storedUser] = await Promise.all([
                    AsyncStorage.getItem('studyhub_token'),
                    AsyncStorage.getItem('studyhub_user'),
                ]);
                if (storedToken && storedUser) {
                    setToken(storedToken);
                    setUser(JSON.parse(storedUser));
                }
            } catch (_) { }
            setLoading(false);
        })();
    }, []);

    // Called after successful login or register
    const login = async (newToken, newUser) => {
        await AsyncStorage.setItem('studyhub_token', newToken);
        await AsyncStorage.setItem('studyhub_user', JSON.stringify(newUser));
        setToken(newToken);
        setUser(newUser);
    };

    // Called on logout
    const logout = async () => {
        await AsyncStorage.removeItem('studyhub_token');
        await AsyncStorage.removeItem('studyhub_user');
        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, token, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
