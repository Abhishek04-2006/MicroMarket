const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../config/database');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// GET /favorites
router.get('/', authenticate, (req, res) => {
    try {
        const userFavorites = db.get('favorites').filter({ user_id: req.user.id }).value();
        const productIds = userFavorites.map(f => f.product_id);
        const users = db.get('users').value();
        const userMap = {};
        users.forEach(u => { userMap[u.id] = u; });

        const favorites = productIds.map(pid => {
            const product = db.get('products').find({ id: pid }).value();
            if (!product) return null;
            const fav = userFavorites.find(f => f.product_id === pid);
            const seller = userMap[product.seller_id] || {};
            return { ...product, seller_name: seller.name, seller_avatar: seller.avatar, favorited_at: fav.created_at };
        }).filter(Boolean);

        favorites.sort((a, b) => new Date(b.favorited_at) - new Date(a.favorited_at));

        res.json({ success: true, data: { favorites, total: favorites.length } });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

// GET /favorites/check/:productId
router.get('/check/:productId', authenticate, (req, res) => {
    try {
        const fav = db.get('favorites').find({ user_id: req.user.id, product_id: req.params.productId }).value();
        res.json({ success: true, data: { isFavorited: !!fav } });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

// POST /favorites/:productId
router.post('/:productId', authenticate, (req, res) => {
    try {
        const { productId } = req.params;
        const product = db.get('products').find({ id: productId }).value();
        if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

        const existing = db.get('favorites').find({ user_id: req.user.id, product_id: productId }).value();
        if (existing) return res.status(409).json({ success: false, message: 'Product already in favorites' });

        const favoriteId = uuidv4();
        db.get('favorites').push({ id: favoriteId, user_id: req.user.id, product_id: productId, created_at: new Date().toISOString() }).write();

        res.status(201).json({ success: true, message: 'Added to favorites', data: { favoriteId } });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

// DELETE /favorites/:productId
router.delete('/:productId', authenticate, (req, res) => {
    try {
        const { productId } = req.params;
        const fav = db.get('favorites').find({ user_id: req.user.id, product_id: productId }).value();
        if (!fav) return res.status(404).json({ success: false, message: 'Product not in favorites' });

        db.get('favorites').remove({ user_id: req.user.id, product_id: productId }).write();
        res.json({ success: true, message: 'Removed from favorites' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

module.exports = router;
