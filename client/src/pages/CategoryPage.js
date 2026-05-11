import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';

const CategoryPage = () => {
    const { gender, category } = useParams();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchProducts();
    }, [gender, category]);

    const fetchProducts = async () => {
        setLoading(true);
        try {
            // Convert URL category to database category
            const categoryMap = {
                'dresses-tunics': 'Dresses & Tunics',
                'tops-kurtis': 'Tops & Kurtis',
                'kurtis-suits': 'Kurtis & Suits',
                'shirts-jeans': 'Shirts & Jeans',
                'tshirts-shorts': 'T-Shirts & Shorts',
                'kurtas-pajamas': 'Kurtas & Pajamas'
            };
            
            const dbCategory = categoryMap[category] || category;
            
            // Call backend API
            const response = await axios.get(`http://localhost:5002/api/products/category/${gender}/${dbCategory}`);
            
            if (response.data.success) {
                setProducts(response.data.products);
            }
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    // Helper to format title
    const getTitle = () => {
        const titles = {
            'dresses-tunics': 'Dresses & Tunics',
            'tops-kurtis': 'Tops & Kurtis',
            'kurtis-suits': 'Kurtis & Suits',
            'shirts-jeans': 'Shirts & Jeans',
            'tshirts-shorts': 'T-Shirts & Shorts',
            'kurtas-pajamas': 'Kurtas & Pajamas'
        };
        const genderName = gender.charAt(0).toUpperCase() + gender.slice(1);
        const categoryName = titles[category] || category;
        return `${genderName} ${categoryName}`;
    };

    if (loading) {
        return <div style={{ padding: '100px', textAlign: 'center' }}>Loading...</div>;
    }

    return (
        <div style={{ padding: '100px 20px', maxWidth: '1200px', margin: '0 auto' }}>
            <Link to="/shop">← Back to Shop</Link>
            <h1>{getTitle()}</h1>
            <p>{products.length} products found</p>
            
            {products.length === 0 ? (
                <p>No products found. Please add products to database.</p>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
                    {products.map(product => (
                        <div key={product.id} style={{ border: '1px solid #ddd', padding: '10px', borderRadius: '8px' }}>
                            <img src={product.image_url} alt={product.name} style={{ width: '100%', height: '200px', objectFit: 'cover' }} />
                            <h3>{product.name}</h3>
                            <p>₹{product.price}</p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default CategoryPage;
