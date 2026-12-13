import { useEffect, useRef } from 'react';
import Logo from "./components/Logo.jsx";
import Stars from "./components/Stars.jsx";
import Subtitle from "./components/Subtitle.jsx";

import './App.css';

export default function Main(){
  // Settings
  const topSpacing = 500;
  const animationDistance = 450;
  const smoothness = 0.3;

  // Variables
  const scrollProgress = useRef(0);
  const smoothedProgress = useRef(0);
  const backgroundRef = useRef(null);
  const subtitleRef = useRef(null);

  // Functions
  function lerp(a,b,t){
    return a + (b - a) * t;
  }

  function easeInOutQuad(t) {
  return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
  }

  // Get progress
  useEffect(() => {
    const update = () => {
      let progress = window.scrollY / animationDistance;
      scrollProgress.current = Math.max(0, Math.min(1, progress));

      smoothedProgress.current = lerp(smoothedProgress.current, scrollProgress.current, smoothness);
      
      const { current } = smoothedProgress;
      if (backgroundRef.current) {
        backgroundRef.current.style.height = `${50 + (current * 45)}vh`;
        backgroundRef.current.style.width = `${80 + (current * 17)}vw`;
        backgroundRef.current.style.borderRadius = `${300 - (current * 398)}px`;
        backgroundRef.current.style.clipPath = `inset(0 round ${300 - (current * 398)}px)`;
      }

      if (subtitleRef && current > 0.0) {
        subtitleRef.current.style.animation = `none`;
        subtitleRef.current.style.letterSpacing = `${15 + (current * 100)}%`;
        subtitleRef.current.style.fontSize = `${25 - (current * 15)}px`;
        subtitleRef.current.style.opacity = `${1 - (current )}`;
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
            <Logo className="logo" />
            <Subtitle ref={subtitleRef}/>
          </div>
        </div>
      </div>
      {<div className="about-me-background" style={{ height: '500vh' }}></div>}
    </>
  );
}

