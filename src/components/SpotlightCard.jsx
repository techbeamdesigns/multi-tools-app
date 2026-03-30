import React, { useRef, useState, useEffect } from 'react';

/**
 * SpotlightCard - A wrapper component that adds a "light follow" effect on hover.
 * Uses CSS variables for high performance.
 */
const SpotlightCard = ({ 
  children, 
  className = "", 
  containerClass = "",
  as: Component = "div",
  ...props 
}) => {
  const containerRef = useRef(null);

  const handleMouseMove = (e) => {
    if (!containerRef.current) return;
    const { left, top } = containerRef.current.getBoundingClientRect();
    const x = e.clientX - left;
    const y = e.clientY - top;
    containerRef.current.style.setProperty('--mouse-x', `${x}px`);
    containerRef.current.style.setProperty('--mouse-y', `${y}px`);
  };

  return (
    <Component
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className={`spotlight-card ${className}`}
      {...props}
    >
      <div className="spotlight-light" aria-hidden="true" />
      <div className={`spotlight-content ${containerClass}`}>
        {children}
      </div>
    </Component>
  );
};

export default SpotlightCard;
