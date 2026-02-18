import { useState, useEffect, useCallback } from 'react';
import api from '../lib/api';

export const useFavorites = (user) => {
    const [favorites, setFavorites] = useState(new Set());
    const [loading, setLoading] = useState(false);

    const fetchFavorites = useCallback(async () => {
        if (!user) { setFavorites(new Set()); return; }
        try {
            const res = await api.get('/favorites');
            const ids = res.data.data.favorites.map(f => f.id);
            setFavorites(new Set(ids));
        } catch { }
    }, [user]);

    useEffect(() => { fetchFavorites(); }, [fetchFavorites]);

    const toggleFavorite = async (productId) => {
        if (!user) return false;
        const isFav = favorites.has(productId);
        try {
            if (isFav) {
                await api.delete(`/favorites/${productId}`);
                setFavorites(prev => { const next = new Set(prev); next.delete(productId); return next; });
            } else {
                await api.post(`/favorites/${productId}`);
                setFavorites(prev => new Set([...prev, productId]));
            }
            return !isFav;
        } catch (e) {
            console.error('Toggle favorite error:', e);
            return isFav;
        }
    };

    return { favorites, toggleFavorite, refetch: fetchFavorites };
};
