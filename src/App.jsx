import { useEffect, useRef } from 'react';
import Logo from "./components/Logo.jsx";
import Stars from "./components/Stars.jsx";
import Subtitle from "./components/Subtitle.jsx";
import AboutMe from "./components/AboutMe.jsx";

import './App.css';

export default function Main(){
  // Settings
  const topSpacing = 500;
  const animationDistance = 450;
  const smoothness = 0.3;

  // Variables
  const scrollProgress = useRef(0);
  const easedProgress = useRef(0);
  const smoothedProgress = useRef(0);
  const backgroundRef = useRef(null);
  const subtitleRef = useRef(null);
  const logoRefs = useRef([]);

  // Functions
  function lerp(a,b,t){
    return a + (b - a) * t;
  }

  function easeInOutQuad(t) {
  return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
  }
  
  useEffect(() => {
    const update = () => {
      // Get progress
      let progress = window.scrollY / animationDistance;
      scrollProgress.current = Math.max(0, Math.min(1, progress));
      easedProgress.current = easeInOutQuad(scrollProgress.current);
      smoothedProgress.current = lerp(smoothedProgress.current, easedProgress.current, smoothness);
      
      const { current } = smoothedProgress;
      if (current > 0) {
        // Set background
        if (backgroundRef.current) {
          backgroundRef.current.style.animation = `none`;
          backgroundRef.current.style.filter = `blur(0px)`;
          backgroundRef.current.style.height = `${50 + (current * 45)}vh`;
          backgroundRef.current.style.width = `${80 + (current * 17)}vw`;
          backgroundRef.current.style.borderRadius = `${300 - (current * 298)}px`;
          backgroundRef.current.style.clipPath = `inset(0 round ${300 - (current * 298)}px)`;
        }

        // Set subtitle
        if (subtitleRef) {
          subtitleRef.current.style.animation = `none`;
          subtitleRef.current.style.letterSpacing = `${15 + (current * 100)}%`;
          subtitleRef.current.style.fontSize = `${35 - (current * 15)}px`;
          subtitleRef.current.style.opacity = `${1 - (current )}`;
          subtitleRef.current.style.filter = `blur(${current * 8}px) drop-shadow(0px 2px 1px var(--shadow))`;
        }

        // Set letters
        logoRefs.current.forEach((el, i) => {
          if (el) {
            if (current >= 0.999) el.style.animation = `fade-down 2000ms cubic-bezier(.35,1.09,.63,1.01) forwards`;
            else el.style.animation = `fade-up 2000ms cubic-bezier(.35,1.09,.63,1.01) forwards`;
          }
        });
      }
      
      requestAnimationFrame(update);
    };

    const frameId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frameId);
  }, []);

  return (
    <>
      <div className="logo-page">
        <div style={{ height: `${topSpacing}px` }} />
        <div className="logo-background" ref={backgroundRef}>
          <Stars />
          <div className="logo-subtitle-container">
            <Logo className="logo" setRefs={(index, el) => (logoRefs.current[index] = el)}/>
            <Subtitle ref={subtitleRef}/>
            <AboutMe /> 
          </div>
        </div>
      </div>
      <div className="scroll-spacer" />
    </>
  );
}

