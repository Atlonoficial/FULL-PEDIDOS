// Push notification utilities for PWA

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

/**
 * Check if push notifications are supported
 */
export function isPushSupported(): boolean {
    return 'serviceWorker' in navigator && 'PushManager' in window;
}

/**
 * Request notification permission
 */
export async function requestNotificationPermission(): Promise<NotificationPermission> {
    if (!('Notification' in window)) {
        console.warn('Notifications not supported');
        return 'denied';
    }

    const permission = await Notification.requestPermission();
    return permission;
}

/**
 * Register service worker
 */
export async function registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
    if (!('serviceWorker' in navigator)) {
        console.warn('Service Worker not supported');
        return null;
    }

    try {
        const registration = await navigator.serviceWorker.register('/sw.js');
        console.log('Service Worker registered:', registration);
        return registration;
    } catch (error) {
        console.error('Service Worker registration failed:', error);
        return null;
    }
}

/**
 * Get VAPID public key from server
 */
async function getVapidPublicKey(storeSlug: string): Promise<string | null> {
    try {
        const response = await fetch(`${API_URL}/public/stores/${storeSlug}/notifications/vapid-key`);
        const data = await response.json();
        return data.publicKey;
    } catch (error) {
        console.error('Failed to get VAPID key:', error);
        return null;
    }
}

/**
 * Convert VAPID key to Uint8Array
 */
function urlBase64ToUint8Array(base64String: string): Uint8Array {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);

    for (let i = 0; i < rawData.length; ++i) {
        outputArray[i] = rawData.charCodeAt(i);
    }

    return outputArray;
}

/**
 * Subscribe to push notifications
 */
export async function subscribeToPush(
    storeSlug: string,
    customerId?: string
): Promise<boolean> {
    if (!isPushSupported()) {
        console.warn('Push not supported');
        return false;
    }

    try {
        // Request permission
        const permission = await requestNotificationPermission();
        if (permission !== 'granted') {
            console.warn('Notification permission denied');
            return false;
        }

        // Get service worker registration
        const registration = await navigator.serviceWorker.ready;

        // Get VAPID key
        const vapidPublicKey = await getVapidPublicKey(storeSlug);
        if (!vapidPublicKey) {
            throw new Error('Failed to get VAPID key');
        }

        // Subscribe to push
        const applicationServerKey = urlBase64ToUint8Array(vapidPublicKey);
        const subscription = await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: applicationServerKey.buffer as ArrayBuffer,
        });

        // Send subscription to server
        const keys = subscription.toJSON().keys || {};

        const response = await fetch(`${API_URL}/public/stores/${storeSlug}/notifications/subscribe`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                endpoint: subscription.endpoint,
                p256dh: keys.p256dh,
                auth: keys.auth,
                userAgent: navigator.userAgent,
                customerId,
            }),
        });

        const result = await response.json();
        console.log('Push subscription successful:', result);
        return result.success;
    } catch (error) {
        console.error('Failed to subscribe to push:', error);
        return false;
    }
}

/**
 * Unsubscribe from push notifications
 */
export async function unsubscribeFromPush(storeSlug: string): Promise<boolean> {
    try {
        const registration = await navigator.serviceWorker.ready;
        const subscription = await registration.pushManager.getSubscription();

        if (subscription) {
            // Unsubscribe locally
            await subscription.unsubscribe();

            // Notify server
            await fetch(`${API_URL}/public/stores/${storeSlug}/notifications/unsubscribe`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ endpoint: subscription.endpoint }),
            });
        }

        return true;
    } catch (error) {
        console.error('Failed to unsubscribe:', error);
        return false;
    }
}

/**
 * Check if already subscribed
 */
export async function isSubscribed(): Promise<boolean> {
    if (!isPushSupported()) return false;

    try {
        const registration = await navigator.serviceWorker.ready;
        const subscription = await registration.pushManager.getSubscription();
        return !!subscription;
    } catch {
        return false;
    }
}

/**
 * Show local notification (for testing)
 */
export async function showLocalNotification(
    title: string,
    body: string,
    icon?: string
): Promise<void> {
    if (Notification.permission !== 'granted') {
        await requestNotificationPermission();
    }

    const registration = await navigator.serviceWorker.ready;
    await registration.showNotification(title, {
        body,
        icon: icon || '/icon-192x192.png',
        badge: '/icon-72x72.png',
    });
}
