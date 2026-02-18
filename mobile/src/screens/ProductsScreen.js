import React, { useState, useEffect, useCallback } from 'react';
import {
    View, Text, StyleSheet, FlatList, TouchableOpacity,
    TextInput, ActivityIndicator, RefreshControl, Image,
} from 'react-native';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { COLORS, SPACING, RADIUS } from '../theme/colors';

export default function ProductsScreen({ navigation }) {
    const { user } = useAuth();
    const [products, setProducts] = useState([]);
    const [pagination, setPagination] = useState({});
    const [categories, setCategories] = useState([]);
    const [favorites, setFavorites] = useState(new Set());
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('');
    const [page, setPage] = useState(1);
    const [loadingMore, setLoadingMore] = useState(false);

    const fetchFavorites = useCallback(async () => {
        if (!user) return;
        try {
            const res = await api.get('/favorites');
            setFavorites(new Set(res.data.data.favorites.map(f => f.id)));
        } catch { }
    }, [user]);

    const fetchProducts = useCallback(async (pageNum = 1, append = false) => {
        if (pageNum === 1) setLoading(true);
        else setLoadingMore(true);
        try {
            const params = new URLSearchParams({ page: pageNum, limit: 10, sortBy: 'newest' });
            if (search) params.set('search', search);
            if (category) params.set('category', category);
            const res = await api.get(`/products?${params}`);
            const newProducts = res.data.data.products;
            setProducts(prev => append ? [...prev, ...newProducts] : newProducts);
            setPagination(res.data.data.pagination);
            if (res.data.data.categories.length) setCategories(res.data.data.categories);
        } catch (err) {
            console.error('Fetch error:', err);
        } finally {
            setLoading(false);
            setLoadingMore(false);
            setRefreshing(false);
        }
    }, [search, category]);

    useEffect(() => {
        const timer = setTimeout(() => { setPage(1); fetchProducts(1); }, 400);
        return () => clearTimeout(timer);
    }, [search, category]);

    useEffect(() => { fetchFavorites(); }, [fetchFavorites]);

    const handleRefresh = () => {
        setRefreshing(true);
        setPage(1);
        fetchProducts(1);
        fetchFavorites();
    };

    const handleLoadMore = () => {
        if (pagination.hasNext && !loadingMore) {
            const nextPage = page + 1;
            setPage(nextPage);
            fetchProducts(nextPage, true);
        }
    };

    const toggleFavorite = async (productId) => {
        if (!user) {
            navigation.navigate('Login');
            return;
        }
        const isFav = favorites.has(productId);
        try {
            if (isFav) {
                await api.delete(`/favorites/${productId}`);
                setFavorites(prev => { const next = new Set(prev); next.delete(productId); return next; });
            } else {
                await api.post(`/favorites/${productId}`);
                setFavorites(prev => new Set([...prev, productId]));
            }
        } catch { }
    };

    const renderProduct = ({ item }) => (
        <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('ProductDetail', { productId: item.id, favorites, toggleFavorite })}
            activeOpacity={0.8}
        >
            <Image
                source={{ uri: item.image }}
                style={styles.cardImage}
                defaultSource={{ uri: 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&q=60' }}
            />
            <View style={styles.cardBadge}>
                <Text style={styles.cardBadgeText}>{item.category}</Text>
            </View>
            <TouchableOpacity
                style={[styles.favBtn, favorites.has(item.id) && styles.favBtnActive]}
                onPress={() => toggleFavorite(item.id)}
            >
                <Text style={styles.favBtnText}>{favorites.has(item.id) ? '❤️' : '🤍'}</Text>
            </TouchableOpacity>
            <View style={styles.cardBody}>
                <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>
                <Text style={styles.cardDesc} numberOfLines={2}>{item.description}</Text>
                <View style={styles.cardFooter}>
                    <Text style={styles.cardPrice}>${item.price.toFixed(2)}</Text>
                    <Text style={[styles.stockText, { color: item.stock === 0 ? COLORS.error : item.stock < 10 ? COLORS.warning : COLORS.success }]}>
                        {item.stock === 0 ? 'Out of Stock' : item.stock < 10 ? `${item.stock} left` : 'In Stock'}
                    </Text>
                </View>
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            {/* Search */}
            <View style={styles.searchBar}>
                <Text style={styles.searchIcon}>🔍</Text>
                <TextInput
                    style={styles.searchInput}
                    value={search}
                    onChangeText={setSearch}
                    placeholder="Search products..."
                    placeholderTextColor={COLORS.textMuted}
                />
                {search ? (
                    <TouchableOpacity onPress={() => setSearch('')}>
                        <Text style={{ color: COLORS.textMuted, fontSize: 18 }}>✕</Text>
                    </TouchableOpacity>
                ) : null}
            </View>

            {/* Category chips */}
            {categories.length > 0 && (
                <FlatList
                    horizontal
                    data={['All', ...categories]}
                    keyExtractor={(c) => c}
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.chips}
                    renderItem={({ item: c }) => (
                        <TouchableOpacity
                            style={[styles.chip, (c === 'All' ? !category : category === c) && styles.chipActive]}
                            onPress={() => setCategory(c === 'All' ? '' : c === category ? '' : c)}
                        >
                            <Text style={[styles.chipText, (c === 'All' ? !category : category === c) && styles.chipTextActive]}>
                                {c}
                            </Text>
                        </TouchableOpacity>
                    )}
                />
            )}

            {loading ? (
                <View style={styles.center}>
                    <ActivityIndicator size="large" color={COLORS.accent} />
                    <Text style={styles.loadingText}>Loading products...</Text>
                </View>
            ) : (
                <FlatList
                    data={products}
                    keyExtractor={(item) => item.id}
                    renderItem={renderProduct}
                    numColumns={2}
                    columnWrapperStyle={styles.row}
                    contentContainerStyle={styles.list}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={COLORS.accent} />}
                    onEndReached={handleLoadMore}
                    onEndReachedThreshold={0.3}
                    ListFooterComponent={loadingMore ? <ActivityIndicator color={COLORS.accent} style={{ padding: 20 }} /> : null}
                    ListEmptyComponent={
                        <View style={styles.empty}>
                            <Text style={styles.emptyIcon}>🔍</Text>
                            <Text style={styles.emptyTitle}>No products found</Text>
                            <Text style={styles.emptyText}>Try adjusting your search</Text>
                        </View>
                    }
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.bg },
    searchBar: {
        flexDirection: 'row', alignItems: 'center', gap: SPACING.sm,
        margin: SPACING.md, padding: SPACING.sm + 4, backgroundColor: COLORS.bgInput,
        borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border,
    },
    searchIcon: { fontSize: 16 },
    searchInput: { flex: 1, color: COLORS.textPrimary, fontSize: 15 },
    chips: { paddingHorizontal: SPACING.md, paddingBottom: SPACING.sm, gap: SPACING.sm },
    chip: {
        paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs + 2,
        borderRadius: RADIUS.full, borderWidth: 1, borderColor: COLORS.border,
        backgroundColor: COLORS.bgCard,
    },
    chipActive: { borderColor: COLORS.accent, backgroundColor: COLORS.accentLight },
    chipText: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '500' },
    chipTextActive: { color: COLORS.accent },
    list: { padding: SPACING.sm },
    row: { gap: SPACING.sm, paddingHorizontal: SPACING.sm },
    card: {
        flex: 1, backgroundColor: COLORS.bgCard, borderRadius: RADIUS.lg,
        overflow: 'hidden', borderWidth: 1, borderColor: COLORS.border, marginBottom: SPACING.sm,
    },
    cardImage: { width: '100%', aspectRatio: 1, resizeMode: 'cover' },
    cardBadge: {
        position: 'absolute', top: 8, left: 8, backgroundColor: 'rgba(10,10,15,0.85)',
        borderRadius: RADIUS.sm, paddingHorizontal: 8, paddingVertical: 3,
        borderWidth: 1, borderColor: COLORS.border,
    },
    cardBadgeText: { color: COLORS.textSecondary, fontSize: 10, fontWeight: '600' },
    favBtn: {
        position: 'absolute', top: 8, right: 8, width: 32, height: 32,
        borderRadius: 16, backgroundColor: 'rgba(10,10,15,0.85)',
        alignItems: 'center', justifyContent: 'center',
        borderWidth: 1, borderColor: COLORS.border,
    },
    favBtnActive: { borderColor: COLORS.accent2, backgroundColor: 'rgba(255,107,157,0.2)' },
    favBtnText: { fontSize: 14 },
    cardBody: { padding: SPACING.sm },
    cardTitle: { color: COLORS.textPrimary, fontSize: 13, fontWeight: '600', marginBottom: 4, lineHeight: 18 },
    cardDesc: { color: COLORS.textMuted, fontSize: 11, lineHeight: 16, marginBottom: 8 },
    cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    cardPrice: { color: COLORS.textPrimary, fontSize: 15, fontWeight: '700' },
    stockText: { fontSize: 10, fontWeight: '600' },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: SPACING.md },
    loadingText: { color: COLORS.textSecondary, fontSize: 14 },
    empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACING.xxl },
    emptyIcon: { fontSize: 48, marginBottom: SPACING.md },
    emptyTitle: { color: COLORS.textPrimary, fontSize: 18, fontWeight: '700', marginBottom: SPACING.sm },
    emptyText: { color: COLORS.textSecondary, fontSize: 14 },
});
