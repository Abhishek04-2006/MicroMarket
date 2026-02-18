import React, { useState, useEffect } from 'react';
import {
    View, Text, StyleSheet, ScrollView, Image, TouchableOpacity,
    ActivityIndicator, Alert,
} from 'react-native';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { COLORS, SPACING, RADIUS } from '../theme/colors';

export default function ProductDetailScreen({ route, navigation }) {
    const { productId } = route.params;
    const { user } = useAuth();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isFav, setIsFav] = useState(false);
    const [favLoading, setFavLoading] = useState(false);

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const res = await api.get(`/products/${productId}`);
                setProduct(res.data.data.product);
                if (user) {
                    const favRes = await api.get(`/favorites/check/${productId}`);
                    setIsFav(favRes.data.data.isFavorited);
                }
            } catch {
                Alert.alert('Error', 'Product not found');
                navigation.goBack();
            } finally {
                setLoading(false);
            }
        };
        fetchProduct();
    }, [productId, user]);

    const handleFavorite = async () => {
        if (!user) {
            navigation.navigate('Login');
            return;
        }
        setFavLoading(true);
        try {
            if (isFav) {
                await api.delete(`/favorites/${productId}`);
                setIsFav(false);
            } else {
                await api.post(`/favorites/${productId}`);
                setIsFav(true);
            }
        } catch (err) {
            Alert.alert('Error', err.response?.data?.message || 'Something went wrong');
        } finally {
            setFavLoading(false);
        }
    };

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={COLORS.accent} />
            </View>
        );
    }

    if (!product) return null;

    const stockStatus = product.stock === 0
        ? { label: 'Out of Stock', color: COLORS.error }
        : product.stock < 10
            ? { label: `Only ${product.stock} left`, color: COLORS.warning }
            : { label: `${product.stock} in stock`, color: COLORS.success };

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            <Image
                source={{ uri: product.image }}
                style={styles.image}
                resizeMode="cover"
            />

            <View style={styles.content}>
                <View style={styles.categoryBadge}>
                    <Text style={styles.categoryText}>{product.category}</Text>
                </View>

                <Text style={styles.title}>{product.title}</Text>
                <Text style={styles.price}>${product.price.toFixed(2)}</Text>

                <Text style={styles.desc}>{product.description}</Text>

                {/* Meta */}
                <View style={styles.metaCard}>
                    <View style={styles.metaRow}>
                        <Text style={styles.metaLabel}>📦 Stock</Text>
                        <Text style={[styles.metaValue, { color: stockStatus.color }]}>{stockStatus.label}</Text>
                    </View>
                    <View style={styles.divider} />
                    <View style={styles.metaRow}>
                        <Text style={styles.metaLabel}>🏷️ Category</Text>
                        <Text style={styles.metaValue}>{product.category}</Text>
                    </View>
                    <View style={styles.divider} />
                    <View style={styles.metaRow}>
                        <Text style={styles.metaLabel}>📅 Listed</Text>
                        <Text style={styles.metaValue}>
                            {new Date(product.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                        </Text>
                    </View>
                </View>

                {/* Seller */}
                {product.seller_name && (
                    <View style={styles.sellerCard}>
                        <Image
                            source={{ uri: product.seller_avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${product.seller_name}` }}
                            style={styles.sellerAvatar}
                        />
                        <View>
                            <Text style={styles.sellerName}>{product.seller_name}</Text>
                            <Text style={styles.sellerLabel}>Seller</Text>
                        </View>
                    </View>
                )}

                {/* Favorite Button */}
                <TouchableOpacity
                    style={[styles.favButton, isFav && styles.favButtonActive]}
                    onPress={handleFavorite}
                    disabled={favLoading}
                >
                    {favLoading ? (
                        <ActivityIndicator color={isFav ? COLORS.error : COLORS.white} />
                    ) : (
                        <>
                            <Text style={styles.favButtonIcon}>{isFav ? '❤️' : '🤍'}</Text>
                            <Text style={[styles.favButtonText, isFav && styles.favButtonTextActive]}>
                                {isFav ? 'Saved to Favorites' : 'Save to Favorites'}
                            </Text>
                        </>
                    )}
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.bg },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.bg },
    image: { width: '100%', aspectRatio: 1 },
    content: { padding: SPACING.lg, gap: SPACING.md },
    categoryBadge: {
        alignSelf: 'flex-start', paddingHorizontal: SPACING.md, paddingVertical: 4,
        backgroundColor: COLORS.accentLight, borderRadius: RADIUS.full,
        borderWidth: 1, borderColor: 'rgba(108,99,255,0.3)',
    },
    categoryText: { color: COLORS.accent, fontSize: 12, fontWeight: '700' },
    title: { fontSize: 24, fontWeight: '800', color: COLORS.textPrimary, lineHeight: 30, letterSpacing: -0.5 },
    price: { fontSize: 32, fontWeight: '800', color: COLORS.accent },
    desc: { fontSize: 15, color: COLORS.textSecondary, lineHeight: 24 },
    metaCard: {
        backgroundColor: COLORS.bgCard, borderRadius: RADIUS.lg,
        borderWidth: 1, borderColor: COLORS.border, padding: SPACING.md,
    },
    metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: SPACING.sm },
    metaLabel: { color: COLORS.textMuted, fontSize: 14 },
    metaValue: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '500' },
    divider: { height: 1, backgroundColor: COLORS.border },
    sellerCard: {
        flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
        backgroundColor: COLORS.bgCard, borderRadius: RADIUS.lg,
        borderWidth: 1, borderColor: COLORS.border, padding: SPACING.md,
    },
    sellerAvatar: { width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderColor: COLORS.border },
    sellerName: { color: COLORS.textPrimary, fontSize: 15, fontWeight: '600' },
    sellerLabel: { color: COLORS.textMuted, fontSize: 12 },
    favButton: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        gap: SPACING.sm, backgroundColor: COLORS.accent, borderRadius: RADIUS.md,
        padding: SPACING.md + 2, marginTop: SPACING.sm,
    },
    favButtonActive: { backgroundColor: 'rgba(255,77,109,0.15)', borderWidth: 1, borderColor: 'rgba(255,77,109,0.4)' },
    favButtonIcon: { fontSize: 20 },
    favButtonText: { color: COLORS.white, fontSize: 16, fontWeight: '700' },
    favButtonTextActive: { color: COLORS.error },
});
