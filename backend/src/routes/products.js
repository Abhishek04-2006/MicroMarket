const express = require('express');
const { body, query } = require('express-validator');
const { v4: uuidv4 } = require('uuid');
const db = require('../config/database');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const router = express.Router();

// GET /products - List with search + pagination
router.get(
    '/',
    [
        query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
        query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be 1-50'),
        query('search').optional().trim(),
        query('category').optional().trim(),
        query('minPrice').optional().isFloat({ min: 0 }),
        query('maxPrice').optional().isFloat({ min: 0 }),
        query('sortBy').optional().isIn(['price_asc', 'price_desc', 'newest', 'oldest']),
    ],
    validate,
    (req, res) => {
        try {
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            const search = (req.query.search || '').toLowerCase();
            const category = req.query.category || '';
            const minPrice = req.query.minPrice ? parseFloat(req.query.minPrice) : null;
            const maxPrice = req.query.maxPrice ? parseFloat(req.query.maxPrice) : null;
            const sortBy = req.query.sortBy || 'newest';

            const users = db.get('users').value();
            const userMap = {};
            users.forEach(u => { userMap[u.id] = u; });

            let products = db.get('products').value().map(p => {
                const seller = userMap[p.seller_id] || {};
                return { ...p, seller_name: seller.name || 'Unknown', seller_avatar: seller.avatar || '' };
            });

            // Filter
            if (search) {
                products = products.filter(p =>
                    p.title.toLowerCase().includes(search) ||
                    p.description.toLowerCase().includes(search)
                );
            }
            if (category) {
                products = products.filter(p => p.category === category);
            }
            if (minPrice !== null) {
                products = products.filter(p => p.price >= minPrice);
            }
            if (maxPrice !== null) {
                products = products.filter(p => p.price <= maxPrice);
            }

            // Sort
            products.sort((a, b) => {
                if (sortBy === 'price_asc') return a.price - b.price;
                if (sortBy === 'price_desc') return b.price - a.price;
                if (sortBy === 'oldest') return new Date(a.created_at) - new Date(b.created_at);
                return new Date(b.created_at) - new Date(a.created_at); // newest
            });

            const total = products.length;
            const offset = (page - 1) * limit;
            const paginatedProducts = products.slice(offset, offset + limit);

            // Get categories
            const categories = [...new Set(db.get('products').value().map(p => p.category))].sort();

            res.json({
                success: true,
                data: {
                    products: paginatedProducts,
                    pagination: {
                        total,
                        page,
                        limit,
                        totalPages: Math.ceil(total / limit),
                        hasNext: page < Math.ceil(total / limit),
                        hasPrev: page > 1,
                    },
                    categories,
                },
            });
        } catch (error) {
            console.error('Get products error:', error);
            res.status(500).json({ success: false, message: 'Internal server error' });
        }
    }
);

// GET /products/:id
router.get('/:id', (req, res) => {
    try {
        const product = db.get('products').find({ id: req.params.id }).value();
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }
        const seller = db.get('users').find({ id: product.seller_id }).value() || {};
        res.json({
            success: true,
            data: { product: { ...product, seller_name: seller.name, seller_avatar: seller.avatar } },
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

// POST /products
router.post(
    '/',
    authenticate,
    [
        body('title').trim().notEmpty().withMessage('Title is required').isLength({ min: 3, max: 100 }),
        body('price').isFloat({ min: 0 }).withMessage('Price must be a non-negative number'),
        body('description').trim().notEmpty().withMessage('Description is required').isLength({ min: 10 }),
        body('image').trim().notEmpty().withMessage('Image URL is required').isURL().withMessage('Image must be a valid URL'),
        body('category').optional().trim(),
        body('stock').optional().isInt({ min: 0 }),
    ],
    validate,
    (req, res) => {
        try {
            const { title, price, description, image, category = 'General', stock = 0 } = req.body;
            const now = new Date().toISOString();
            const newProduct = {
                id: uuidv4(),
                title,
                price: parseFloat(price),
                description,
                image,
                category,
                stock: parseInt(stock),
                seller_id: req.user.id,
                created_at: now,
                updated_at: now,
            };

            db.get('products').push(newProduct).write();
            const seller = db.get('users').find({ id: req.user.id }).value() || {};

            res.status(201).json({
                success: true,
                message: 'Product created successfully',
                data: { product: { ...newProduct, seller_name: seller.name, seller_avatar: seller.avatar } },
            });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Internal server error' });
        }
    }
);

// PUT /products/:id
router.put(
    '/:id',
    authenticate,
    [
        body('title').optional().trim().isLength({ min: 3, max: 100 }),
        body('price').optional().isFloat({ min: 0 }),
        body('description').optional().trim().isLength({ min: 10 }),
        body('image').optional().trim().isURL(),
        body('category').optional().trim(),
        body('stock').optional().isInt({ min: 0 }),
    ],
    validate,
    (req, res) => {
        try {
            const product = db.get('products').find({ id: req.params.id }).value();
            if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
            if (product.seller_id !== req.user.id) return res.status(403).json({ success: false, message: 'Not authorized' });

            const { title, price, description, image, category, stock } = req.body;
            const updates = { updated_at: new Date().toISOString() };
            if (title !== undefined) updates.title = title;
            if (price !== undefined) updates.price = parseFloat(price);
            if (description !== undefined) updates.description = description;
            if (image !== undefined) updates.image = image;
            if (category !== undefined) updates.category = category;
            if (stock !== undefined) updates.stock = parseInt(stock);

            db.get('products').find({ id: req.params.id }).assign(updates).write();
            const updatedProduct = db.get('products').find({ id: req.params.id }).value();
            const seller = db.get('users').find({ id: updatedProduct.seller_id }).value() || {};

            res.json({
                success: true,
                message: 'Product updated successfully',
                data: { product: { ...updatedProduct, seller_name: seller.name, seller_avatar: seller.avatar } },
            });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Internal server error' });
        }
    }
);

// DELETE /products/:id
router.delete('/:id', authenticate, (req, res) => {
    try {
        const product = db.get('products').find({ id: req.params.id }).value();
        if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
        if (product.seller_id !== req.user.id) return res.status(403).json({ success: false, message: 'Not authorized' });

        db.get('products').remove({ id: req.params.id }).write();
        db.get('favorites').remove({ product_id: req.params.id }).write();

        res.json({ success: true, message: 'Product deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

module.exports = router;
