import { createContext, useContext, useState, useCallback, useEffect } from 'react';

const AlertContext = createContext();

export function useAlert() {
    return useContext(AlertContext);
}

export function AlertProvider({ children }) {
    const [alert, setAlert] = useState(null);

    const showAlert = useCallback((message, type = 'success') => {
        setAlert({ message, type, id: Date.now() });
    }, []);

    useEffect(() => {
        if (alert) {
            // Errors tend to be longer and need acting on, so they stay a bit longer
            const timer = setTimeout(() => {
                setAlert(null);
            }, alert.type === 'error' ? 6000 : 3000);
            return () => clearTimeout(timer);
        }
    }, [alert]);

    return (
        <AlertContext.Provider value={{ showAlert }}>
            {children}
            {alert && (
                <div 
                    key={alert.id}
                    className="fixed top-24 right-6 z-50 bg-surface border border-border px-5 py-3.5 rounded-xl shadow-lg flex items-center gap-3 animate-slide-in-right"
                    style={{ animation: 'slideInRight 0.4s ease-out forwards' }}
                >
                    {alert.type === 'success' ? (
                        <svg className="w-5 h-5 text-emerald-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                        </svg>
                    ) : (
                        <svg className="w-5 h-5 text-red-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    )}
                    <span className="text-text-primary text-sm font-medium">{alert.message}</span>
                </div>
            )}
        </AlertContext.Provider>
    );
}
