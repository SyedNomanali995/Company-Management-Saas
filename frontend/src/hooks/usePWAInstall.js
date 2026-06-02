import { useEffect, useState } from 'react';

export default function usePWAInstall() {
    const [deferredPrompt, setDeferredPrompt] = useState(null);
    const [isInstalled, setIsInstalled] = useState(false);

    useEffect(() => {
        function handleBeforeInstall(e) {
            e.preventDefault();
            setDeferredPrompt(e);
        }

        function handleAppInstalled() {
            setIsInstalled(true);
            setDeferredPrompt(null);
        }

        window.addEventListener('beforeinstallprompt', handleBeforeInstall);
        window.addEventListener('appinstalled', handleAppInstalled);

        return () => {
            window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
            window.removeEventListener('appinstalled', handleAppInstalled);
        };
    }, []);

    const promptInstall = async () => {
        if (!deferredPrompt) return false;
        try {
            deferredPrompt.prompt();
            const choice = await deferredPrompt.userChoice;
            const accepted = choice && choice.outcome === 'accepted';
            setDeferredPrompt(null);
            return accepted;
        } catch (err) {
            return false;
        }
    };

    return { canInstall: !!deferredPrompt, promptInstall, isInstalled };
}
