import { useState, useEffect, useRef } from 'react';

export default function ParallaxLayer({ className, depth, mouseInfluence}) {
    const [style, setStyle] = useState({transform: 'translate(0px, 0px)'});
    
    // Variables
    const mousePosition = useRef({ x: 0, y: 0 });

    // Get mouse position
    useEffect(() => {
        const handleMouseMove = (event) => {
          mousePosition.current = { x: event.clientX, y: event.clientY };
        };
    
        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
      }, []);

    useEffect(() => {
    
        let frameId;
    
        const update = () => {
            const parallaxPositionX = window.scrollX + (mousePosition.current.x * mouseInfluence);
            const parallaxPositionY = window.scrollY + (mousePosition.current.y * mouseInfluence);
            const parallaxModifier = (10 / depth) * (window.scrollY * 0.01);

          setStyle({
            transform:
                `translate(${parallaxPositionX * parallaxModifier}px,
                ${parallaxPositionY * parallaxModifier}px)`
            });
    
          frameId = requestAnimationFrame(update);
        };
    
        frameId = requestAnimationFrame(update);
        return () => cancelAnimationFrame(frameId);
      }, []);

    return (
    <div
      style={style}
      className={className}
    />
  );
}