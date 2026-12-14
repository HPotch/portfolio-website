import React, { useState, useEffect, useRef, useLayoutEffect, forwardRef, useImperativeHandle } from 'react';
import './Logo.css';

const LogoLetter = forwardRef(({ sprite, spriteWidth, onMouseEnter, onMouseLeave, onMouseDown, onMouseUp }, ref) => {
  // Events
  const [style, setStyle] = useState({transform: 'translate(0px, 0px) rotate(0deg)',});
  
  // Mouse funcionality
  const isMouseOver = useRef(false); 
  const isMouseDown = useRef(false); 
  onMouseEnter = () => {isMouseOver.current = true};
  onMouseLeave = () => {isMouseOver.current = false};
  onMouseDown = () => {isMouseDown.current = true};
  onMouseUp = () => {isMouseDown.current = false};

  // CREATE VARIABLES
  // References
  const mousePosition = useRef({ x: 0, y: 0 });
  const imgRef = useRef(null);
  const anchor = useRef({ x: 0, y: 0 });

  // Settings
  const startLinearVelocity = 10;
  const startAngularVelocity = 0.1;
  const randomStartPosition = 150;
  const maxMouseInfluence = 0.007;
  const maxMouseDistance = 300;
  const linearFriction = 0.9;
  const angularFriction = 0.999;
  const pushBackForce = 0.01;
  const bouncyness = 0.5;
  const dilationBouncyness = 0.25;
  const mouseOverScale = 0.08;
  const mouseDownScale = -0.2;

  // Variables
  const position = useRef({ x: 0, y: 0 });
  const rotation = useRef(0);
  const scale = useRef(0);
  const linearVelocity = useRef({ x: 0, y: 0 });
  const angularVelocity = useRef(0);
  const dilationVelocity = useRef(0);
  const smoothedAcceleration = useRef({ x: 0, y: 0});
  const smoothedVelocity = useRef({ x: 0, y: 0});
  const smoothedDilationVelocity = useRef(0);

  // SET VARIABLES
  // Get mouse positoin
  useEffect(() => {
    const handleMouseMove = (event) => {
      mousePosition.current = { x: event.clientX, y: event.clientY };
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Get anchor
  useEffect(() => {
    if (imgRef.current) {
      const rect = imgRef.current.getBoundingClientRect();
      anchor.current = {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2
      };
    }
  }, []);

  // THE MOST AWESOME FUNCTION EVERRR
  // Like bro, how is it so short but so mighty fine
  // Also, how does Math not have this!!
  function lerp(a,b,t){
    return a + (b - a) * t;
  }

  useEffect(() => {
    // Start states
    linearVelocity.current.x = (Math.random() - 0.5) * startLinearVelocity; 
    linearVelocity.current.y = (Math.random() - 0.5) * startLinearVelocity;
    angularVelocity.current = (Math.random() - 0.5) * startAngularVelocity;
    position.current.x = (Math.random() - 0.5) * randomStartPosition;
    position.current.y = (Math.random() - 0.5) * randomStartPosition;
    scale.current = 0.5;

    let frameId;

    // Loop
    const update = () => {
      // Calculate local mouse
      const screenPositionX = anchor.current.x + position.current.x;
      const screenPositionY = anchor.current.y + position.current.y;
      const localMousePositionX = mousePosition.current.x - screenPositionX;
      const localMousePositionY = (mousePosition.current.y + window.scrollY) - screenPositionY;
      const distanceToMouse = Math.abs(Math.sqrt(Math.pow(localMousePositionX, 2) + Math.pow(localMousePositionY, 2)));

      // Apply mouse influence
      if (distanceToMouse < maxMouseDistance)
      {
        const influence = Math.min((1.0 - (distanceToMouse / maxMouseDistance)) * maxMouseInfluence, maxMouseInfluence);
        linearVelocity.current.x -= localMousePositionX * influence;
        linearVelocity.current.y -= localMousePositionY * influence;
      }

      // Apply friction
      linearVelocity.current.x *= linearFriction;
      linearVelocity.current.y *= linearFriction;
      angularVelocity.current *= angularFriction;
      if (spriteWidth > 200) angularVelocity.current = 0.2; // A bit hacky but fine, it sets the moon's rotation to always be 0.2
        
      // Apply pushback force
      linearVelocity.current.x += -position.current.x * pushBackForce;
      linearVelocity.current.y += -position.current.y * pushBackForce;

      // Smooth velocity (make it bouncy)
      const targetAccelerationX = linearVelocity.current.x - smoothedVelocity.current.x;
      const targetAccelerationY = linearVelocity.current.y - smoothedVelocity.current.y;
      smoothedAcceleration.current.x = lerp(smoothedAcceleration.current.x, targetAccelerationX, bouncyness);
      smoothedAcceleration.current.y = lerp(smoothedAcceleration.current.y, targetAccelerationY, bouncyness);
      smoothedVelocity.current.x += smoothedAcceleration.current.x;
      smoothedVelocity.current.y += smoothedAcceleration.current.y;

      // Smooth dilation velocity (make it bouncy)
      const targetScale = 1.0 + (isMouseOver.current
        ? mouseOverScale + (isMouseDown.current 
          ? mouseDownScale
          : 0.0)
        : 0.0);
      const targetDilationVelocity = targetScale - scale.current
      dilationVelocity.current = lerp(dilationVelocity.current, targetDilationVelocity, dilationBouncyness);
      scale.current += dilationVelocity.current;
      
      position.current.x += smoothedVelocity.current.x;
      position.current.y += smoothedVelocity.current.y;
      rotation.current += angularVelocity.current;
      scale.current += smoothedDilationVelocity.current;

      // Apply
      setStyle({
        transform: 
          `translate(${position.current.x}px, ${position.current.y}px)
          rotate(${rotation.current}deg)
          scale(${scale.current})`,
        width: `${spriteWidth * scale.current}px`,
        userSelect: `none`,
      });

      frameId = requestAnimationFrame(update);
    };

    frameId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frameId);
  }, []);

  useImperativeHandle(ref, () => imgRef.current);

  return (
    <img
      className="no-select logo-piece"
      src={sprite}
      style={style}
      ref={(el) => {
        imgRef.current = el;
        if (typeof ref === 'function') {
          ref(el);
        } else if (ref) {
          ref.current = el;
        }
      }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onMouseDown={onMouseDown}
      onMouseUp={onMouseUp}
    />
  );
});

export default function Logo( {setRefs} ) {
  const divRef = useRef(null);

  useLayoutEffect(() => {
    const element = divRef.current;
    if (!element) return;

    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const { width, height } = entry.contentRect;
        const parent = entry.target.parentElement;
        
        if (parent) {
          const relativeWidth = parent.offsetWidth / width;
          const relativeHeight = parent.offsetHeight/ height;
          
          if (relativeWidth < 1) {
            divRef.current.style.scale = relativeWidth;
          } else if (relativeHeight < 1) {
            divRef.current.style.scale = relativeHeight;
          }
        }
      }
    });

    resizeObserver.observe(element);
    return () => resizeObserver.disconnect();
  }, []);

  const scale = 0.5;
  const letters = [
    { src: "src/assets/logo_parts/HFull.webp", width: 100},
    { src: "src/assets/logo_parts/Moon.webp", width: 500},
    { src: "src/assets/logo_parts/PFull.webp", width: 100},
    { src: "src/assets/logo_parts/OFull.webp", width: 100},
    { src: "src/assets/logo_parts/TFull.webp", width: 100},
    { src: "src/assets/logo_parts/CFull.webp", width: 100},
    { src: "src/assets/logo_parts/HFull.webp", width: 100},
  ]

  return (
    <div className="logo-container" ref={divRef}>
        {letters.map((letter, index) => (
            <LogoLetter
              key={index}
              sprite={letter.src}
              spriteWidth={letter.width * scale}
              ref={(el) => setRefs(index, el)}
            />
        ))}
    </div>
  );
}