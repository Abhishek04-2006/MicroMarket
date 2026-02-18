import React, { useState, useEffect, useCallback } from 'react';
import {
    View, Text, StyleSheet, FlatList, TouchableOpacity,
    Image, ActivityIndicator, RefreshControl, Alert,
} from 'react-native';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { COLORS, SPACING, RADIUS } from '../theme/colors';

export default function FavoritesScreen({ navigation }) {
    const { user, logout } = useAuth();
    const [favorites, setFavorites] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchFavorites = useCallback(async () => {
        try {
            const res = await api.get('/favorites');
            setFavorites(res.data.data.favorites);
        } catch { }
        setLoading(false);
        setRefreshing(false);
    }, []);

    useEffect(() => { fetchFavorites(); }, [fetchFavorites]);

    const handleRemove = async (productId) => {
        try {
            await api.delete(`/favorites/${productId}`);
            setFavorites(prev => prev.filter(f => f.id !== productId));
        } catch {
            Alert.alert('Error', 'Failed to remove from favorites');
        }
    };

    const handleLogout = () => {
        Alert.alert('Logout', 'Are you sure you want to logout?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Logout', style: 'destructive', onPress: logout },
        ]);
    };

    const renderItem = ({ item }) => (
        <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('Products', { screen: 'ProductDetail', params: { productId: item.id } })}
            activeOpacity={0.8}
        >
            <Image source={{ uri: item.image }} style={styles.cardImage} resizeMode="cover" />
            <View style={styles.cardBody}>
                <Text style={styles.cardCategory}>{item.category}</Text>
                <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>
                <View style={styles.cardFooter}>
                    <Text style={styles.cardPrice}>${item.price.toFixed(2)}</Text>
                    <TouchableOpacity
                        style={styles.removeBtn}
                        onPress={() => handleRemove(item.id)}
                    >
                        <Text style={styles.removeBtnText}>🗑️ Remove</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.headerTitle}>My Favorites</Text>
                    <Text style={styles.headerSub}>{favorites.length} saved items</Text>
                </View>
                <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                    <Text style={styles.logoutText}>Logout</Text>
                </TouchableOpacity>
            </View>

            {/* User info */}
            {user && (
                <View style={styles.userCard}>
                    <Image
                        source={{ uri: user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}` }}
                        style={styles.userAvatar}
                    />
                    <View>
                        <Text style={styles.userName}>{user.name}</Text>
                        <Text style={styles.userEmail}>{user.email}</Text>
                    </View>
                </View>
            )}

            {loading ? (
                <View style={styles.center}>
                    <ActivityIndicator size="large" color={COLORS.accent} />
                </View>
            ) : (
                <FlatList
                    data={favorites}
                    keyExtractor={(item) => item.id}
                    renderItem={renderItem}
                    contentContainerStyle={styles.list}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchFavorites(); }} tintColor={COLORS.accent} />}
                    ListEmptyComponent={
                        <View style={styles.empty}>
                            <Text style={styles.emptyIcon}>💔</Text>
                            <Text style={styles.emptyTitle}>No favorites yet</Text>
                            <Text style={styles.emptyText}>Browse products and save ones you love</Text>
                            <TouchableOpacity style={styles.browseBtn} onPress={() => navigation.navigate('Products')}>
                                <Text style={styles.browseBtnText}>Browse Products</Text>
                            </TouchableOpacity>
                        </View>
                    }
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.bg },
    header: {
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        padding: SPACING.lg, paddingTop: SPACING.xl,
    },
    headerTitle: { fontSize: 24, fontWeight: '800', color: COLORS.textPrimary },
    headerSub: { fontSize: 14, color: COLORS.textSecondary, marginTop: 2 },
    logoutBtn: {
        paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm,
        borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border,
        backgroundColor: COLORS.bgCard,
    },
    logoutText: { color: COLORS.error, fontSize: 13, fontWeight: '600' },
    userCard: {
        flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
        marginHorizontal: SPACING.lg, marginBottom: SPACING.md,
        backgroundColor: COLORS.bgCard, borderRadius: RADIUS.lg,
        borderWidth: 1, borderColor: COLORS.border, padding: SPACING.md,
    },
    userAvatar: { width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderColor: COLORS.accent },
    userName: { color: COLORS.textPrimary, fontSize: 15, fontWeight: '600' },
    userEmail: { color: COLORS.textMuted, fontSize: 12 },
    list: { padding: SPACING.md, gap: SPACING.sm },
    card: {
        flexDirection: 'row', backgroundColor: COLORS.bgCard, borderRadius: RADIUS.lg,
        borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden',
    },
    cardImage: { width: 100, height: 100 },
    cardBody: { flex: 1, padding: SPACING.sm, justifyContent: 'space-between' },
    cardCategory: { color: COLORS.accent, fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
    cardTitle: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '600', lineHeight: 20 },
    cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    cardPrice: { color: COLORS.textPrimary, fontSize: 16, fontWeight: '700' },
    removeBtn: {
        paddingHorizontal: SPACING.sm, paddingVertical: 4,
        borderRadius: RADIUS.sm, backgroundColor: 'rgba(255,77,109,0.1)',
        borderWidth: 1, borderColor: 'rgba(255,77,109,0.3)',
    },
    removeBtnText: { color: COLORS.error, fontSize: 12, fontWeight: '600' },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACING.xxl, gap: SPACING.md },
    emptyIcon: { fontSize: 56 },
    emptyTitle: { color: COLORS.textPrimary, fontSize: 20, fontWeight: '700' },
    emptyText: { color: COLORS.textSecondary, fontSize: 14, textAlign: 'center' },
    browseBtn: {
        backgroundColor: COLORS.accent, borderRadius: RADIUS.md,
        paddingHorizontal: SPACING.xl, paddingVertical: SPACING.sm + 4,
    },
    browseBtnText: { color: COLORS.white, fontSize: 15, fontWeight: '700' },
});
