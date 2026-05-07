import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FaFilter, FaChevronDown, FaChevronUp } from 'react-icons/fa';

const FilterSidebar = ({ filters, onFilterChange }) => {
    const [openSections, setOpenSections] = useState({
        gender: true,
        category: true,
        price: true,
        color: true,
        size: true,
        fabric: true,
        rating: true,
        occasion: true
    });

    const toggleSection = (section) => {
        setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
    };

    const priceRanges = [
        { label: 'Under ₹500', min: 0, max: 500 },
        { label: '₹500 - ₹1000', min: 500, max: 1000 },
        { label: '₹1000 - ₹2000', min: 1000, max: 2000 },
        { label: '₹2000 - ₹5000', min: 2000, max: 5000 },
        { label: 'Above ₹5000', min: 5000, max: Infinity }
    ];

    const ratingOptions = [4, 3, 2, 1];

    const colors = ['Red', 'Blue', 'Green', 'Black', 'White', 'Pink', 'Yellow', 'Purple'];
    const sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '28', '30', '32', '34'];
    const fabrics = ['Cotton', 'Polyester', 'Silk', 'Linen', 'Wool', 'Denim'];
    const occasions = ['Casual', 'Formal', 'Party', 'Wedding', 'Office', 'Sports'];

    const FilterSection = ({ title, section, children }) => (
        <div style={{ marginBottom: '20px', borderBottom: '1px solid #eee', paddingBottom: '15px' }}>
            <div 
                onClick={() => toggleSection(section)}
                style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                    marginBottom: '10px'
                }}
            >
                <span>{title}</span>
                {openSections[section] ? <FaChevronUp /> : <FaChevronDown />}
            </div>
            {openSections[section] && children}
        </div>
    );

    return (
        <div style={{ 
            width: '280px', 
            background: 'white', 
            padding: '20px',
            borderRadius: '12px',
            position: 'sticky',
            top: '80px',
            height: 'fit-content'
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                <FaFilter /> <h3>Filters</h3>
            </div>

            {/* Gender Filter */}
            <FilterSection title="Gender" section="gender">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {['Men', 'Women', 'Kids', 'Girls', 'Boys'].map(gender => (
                        <label key={gender} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                            <input 
                                type="checkbox" 
                                value={gender}
                                onChange={(e) => onFilterChange('gender', e.target.value, e.target.checked)}
                            />
                            <span>{gender}</span>
                        </label>
                    ))}
                </div>
            </FilterSection>

            {/* Category Filter */}
            <FilterSection title="Category" section="category">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {['Dresses', 'T-Shirts', 'Shirts', 'Jeans', 'Kurtas', 'Tunics', 'Shorts'].map(cat => (
                        <label key={cat} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                            <input type="checkbox" value={cat} />
                            <span>{cat}</span>
                        </label>
                    ))}
                </div>
            </FilterSection>

            {/* Price Filter */}
            <FilterSection title="Price" section="price">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {priceRanges.map(range => (
                        <label key={range.label} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                            <input type="radio" name="price" value={range.min} />
                            <span>{range.label}</span>
                        </label>
                    ))}
                </div>
            </FilterSection>

            {/* Color Filter */}
            <FilterSection title="Color" section="color">
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                    {colors.map(color => (
                        <div
                            key={color}
                            style={{
                                width: '35px',
                                height: '35px',
                                borderRadius: '50%',
                                background: color.toLowerCase(),
                                border: '2px solid #ddd',
                                cursor: 'pointer',
                                transition: 'transform 0.2s'
                            }}
                            onClick={() => onFilterChange('color', color)}
                            onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
                            onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                            title={color}
                        />
                    ))}
                </div>
            </FilterSection>

            {/* Size Filter */}
            <FilterSection title="Size" section="size">
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                    {sizes.map(size => (
                        <button
                            key={size}
                            style={{
                                padding: '8px 12px',
                                border: '1px solid #ddd',
                                background: 'white',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                transition: 'all 0.2s'
                            }}
                            onClick={() => onFilterChange('size', size)}
                        >
                            {size}
                        </button>
                    ))}
                </div>
            </FilterSection>

            {/* Rating Filter */}
            <FilterSection title="Customer Rating" section="rating">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {ratingOptions.map(rating => (
                        <label key={rating} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                            <input type="checkbox" />
                            <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
                                {[...Array(5)].map((_, i) => (
                                    <span key={i} style={{ color: i < rating ? '#FFB700' : '#ddd', fontSize: '16px' }}>★</span>
                                ))}
                                <span style={{ marginLeft: '5px' }}>& above</span>
                            </div>
                        </label>
                    ))}
                </div>
            </FilterSection>

            {/* Fabric Filter */}
            <FilterSection title="Fabric" section="fabric">
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                    {fabrics.map(fabric => (
                        <label key={fabric} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                            <input type="checkbox" value={fabric} />
                            <span>{fabric}</span>
                        </label>
                    ))}
                </div>
            </FilterSection>

            {/* Occasion Filter */}
            <FilterSection title="Occasion" section="occasion">
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                    {occasions.map(occasion => (
                        <label key={occasion} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                            <input type="checkbox" value={occasion} />
                            <span>{occasion}</span>
                        </label>
                    ))}
                </div>
            </FilterSection>

            {/* Clear All Filters */}
            <button
                onClick={() => onFilterChange('clear', null)}
                style={{
                    width: '100%',
                    padding: '10px',
                    background: '#FF476C',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    marginTop: '20px',
                    fontWeight: 'bold'
                }}
            >
                Clear All Filters
            </button>
        </div>
    );
};

export default FilterSidebar;