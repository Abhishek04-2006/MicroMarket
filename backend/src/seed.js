require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const db = require('./config/database');

const seed = async () => {
    console.log('🌱 Starting seed...');

    // Clear existing data
    db.set('favorites', []).write();
    db.set('products', []).write();
    db.set('users', []).write();

    const now = new Date().toISOString();

    // Create 2 users
    const users = [
        {
            id: uuidv4(),
            name: 'Alice Johnson',
            email: 'alice@marketplace.com',
            password: await bcrypt.hash('password123', 12),
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alice',
            created_at: now,
            updated_at: now,
        },
        {
            id: uuidv4(),
            name: 'Bob Smith',
            email: 'bob@marketplace.com',
            password: await bcrypt.hash('password123', 12),
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Bob',
            created_at: now,
            updated_at: now,
        },
    ];

    db.set('users', users).write();
    console.log('✅ Created 2 users');

    // Create 10 products
    const products = [
        {
            title: 'Wireless Noise-Cancelling Headphones',
            price: 299.99,
            description: 'Premium over-ear headphones with active noise cancellation, 30-hour battery life, and crystal-clear audio. Perfect for music lovers and remote workers.',
            image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80',
            category: 'Electronics',
            stock: 45,
            seller_id: users[0].id,
        },
        {
            title: 'Mechanical Gaming Keyboard',
            price: 149.99,
            description: 'RGB backlit mechanical keyboard with Cherry MX switches, N-key rollover, and programmable macros. Built for competitive gaming.',
            image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&q=80',
            category: 'Electronics',
            stock: 30,
            seller_id: users[0].id,
        },
        {
            title: 'Minimalist Leather Wallet',
            price: 49.99,
            description: 'Slim RFID-blocking genuine leather wallet with 6 card slots and a hidden cash compartment. Handcrafted in Italy.',
            image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=600&q=80',
            category: 'Accessories',
            stock: 100,
            seller_id: users[0].id,
        },
        {
            title: 'Stainless Steel Water Bottle',
            price: 34.99,
            description: 'Double-walled vacuum insulated bottle that keeps drinks cold for 24 hours or hot for 12 hours. BPA-free and eco-friendly.',
            image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&q=80',
            category: 'Lifestyle',
            stock: 200,
            seller_id: users[1].id,
        },
        {
            title: 'Premium Yoga Mat',
            price: 79.99,
            description: 'Non-slip eco-friendly yoga mat with alignment lines, 6mm thickness for joint support, and carrying strap included.',
            image: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=600&q=80',
            category: 'Sports',
            stock: 75,
            seller_id: users[1].id,
        },
        {
            title: 'Portable Bluetooth Speaker',
            price: 89.99,
            description: 'Waterproof IPX7 speaker with 360° surround sound, 20-hour playtime, and built-in microphone for hands-free calls.',
            image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&q=80',
            category: 'Electronics',
            stock: 60,
            seller_id: users[0].id,
        },
        {
            title: 'Ceramic Coffee Mug Set',
            price: 39.99,
            description: 'Set of 4 handmade ceramic mugs with a modern matte finish. Microwave and dishwasher safe. Each mug holds 12oz.',
            image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=600&q=80',
            category: 'Home',
            stock: 150,
            seller_id: users[1].id,
        },
        {
            title: 'Smart Fitness Tracker',
            price: 199.99,
            description: 'Advanced fitness band with heart rate monitor, sleep tracking, GPS, and 7-day battery life. Compatible with iOS and Android.',
            image: 'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=600&q=80',
            category: 'Electronics',
            stock: 40,
            seller_id: users[0].id,
        },
        {
            title: 'Scented Soy Candle Collection',
            price: 29.99,
            description: 'Set of 3 hand-poured soy wax candles in lavender, vanilla, and eucalyptus scents. 40-hour burn time each.',
            image: 'https://images.unsplash.com/photo-1602874801007-bd458bb1a2c0?w=600&q=80',
            category: 'Home',
            stock: 300,
            seller_id: users[1].id,
        },
        {
            title: 'Vintage Polaroid Camera',
            price: 119.99,
            description: 'Instant film camera with built-in flash, selfie mirror, and double exposure feature. Includes 10 film shots to get started.',
            image: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=600&q=80',
            category: 'Photography',
            stock: 25,
            seller_id: users[1].id,
        },
    ];

    const productDocs = products.map(p => ({
        id: uuidv4(),
        ...p,
        created_at: now,
        updated_at: now,
    }));

    db.set('products', productDocs).write();
    console.log('✅ Created 10 products');
    console.log('\n🎉 Seed completed successfully!');
    console.log('\n📋 Test Credentials:');
    console.log('   User 1: alice@marketplace.com / password123');
    console.log('   User 2: bob@marketplace.com / password123');

    process.exit(0);
};

seed().catch((err) => {
    console.error('❌ Seed failed:', err);
    process.exit(1);
});
