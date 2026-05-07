import React, { useState } from 'react';
import { FaFilter, FaChevronDown, FaChevronUp } from 'react-icons/fa';

const FilterSidebar = ({ filters, onFilterChange }) => {
    const [openSections, setOpenSections] = useState({
        gender: true,
        price: true,
        rating: true
    });

    const toggleSection = (section) => {
        setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
    };

    const priceRanges = [
        { label: 'Under ₹500', min: 0, max: 500 },
        { label: '₹500 - ₹1000', min: 500, max: 1000 },
        { label: '₹1000 - ₹2000', min: 1000, max: 2000 },
        { label: '₹2000 - ₹5000', min: 2000, max: 5000 },
        { label: 'Above ₹5000', min: 5000, max: 100000 }
    ];

    const handleGenderClick = (gender) => {
        const currentGenders = filters.gender || [];
        const newGenders = currentGenders.includes(gender)
            ? currentGenders.filter(g => g !== gender)
            : [...currentGenders, gender];
        
        console.log('Gender filter clicked:', gender, 'New genders:', newGenders);
        onFilterChange('gender', newGenders);
    };

    const handlePriceClick = (range) => {
        const newPriceRange = filters.priceRange?.label === range.label ? null : range;
        console.log('Price filter clicked:', range.label, 'New price range:', newPriceRange);
        onFilterChange('price', newPriceRange);
    };

    const handleRatingClick = (rating) => {
        const currentRatings = filters.ratings || [];
        const newRatings = currentRatings.includes(rating)
            ? currentRatings.filter(r => r !== rating)
            : [...currentRatings, rating];
        
        console.log('Rating filter clicked:', rating, 'New ratings:', newRatings);
        onFilterChange('rating', newRatings);
    };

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

    const activeFilterCount = () => {
        let count = 0;
        if (filters.gender) count += filters.gender.length;
        if (filters.priceRange) count += 1;
        if (filters.ratings) count += filters.ratings.length;
        return count;
    };

    return (
        <div style={{ 
            width: '280px', 
            background: 'white', 
            padding: '20px',
            borderRadius: '12px',
            position: 'sticky',
            top: '80px',
            height: 'fit-content',
            boxShadow: '0 2px 10px rgba(0,0,0,0.05)'
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                <FaFilter /> <h3 style={{ margin: 0 }}>Filters</h3>
                {activeFilterCount() > 0 && (
                    <button
                        onClick={() => {
                            console.log('Clear all filters clicked');
                            onFilterChange('clear', null);
                        }}
                        style={{
                            marginLeft: 'auto',
                            background: 'none',
                            border: 'none',
                            color: '#FF476C',
                            cursor: 'pointer',
                            fontSize: '12px'
                        }}
                    >
                        Clear All ({activeFilterCount()})
                    </button>
                )}
            </div>

            {/* Gender Filter */}
            <FilterSection title="Gender" section="gender">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {['Men', 'Women', 'Kids', 'Girls', 'Boys'].map(gender => (
                        <label key={gender} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                            <input 
                                type="checkbox"
                                checked={(filters.gender || []).includes(gender)}
                                onChange={() => handleGenderClick(gender)}
                            />
                            <span>{gender}</span>
                        </label>
                    ))}
                </div>
            </FilterSection>

            {/* Price Filter */}
            <FilterSection title="Price" section="price">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {priceRanges.map(range => (
                        <label key={range.label} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                            <input 
                                type="radio"
                                name="price"
                                checked={filters.priceRange?.label === range.label}
                                onChange={() => handlePriceClick(range)}
                            />
                            <span>{range.label}</span>
                        </label>
                    ))}
                </div>
            </FilterSection>

            {/* Rating Filter */}
            <FilterSection title="Customer Rating" section="rating">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {[4, 3, 2, 1].map(rating => (
                        <label key={rating} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                            <input 
                                type="checkbox"
                                checked={(filters.ratings || []).includes(rating)}
                                onChange={() => handleRatingClick(rating)}
                            />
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
        </div>
    );
};

export default FilterSidebar;
