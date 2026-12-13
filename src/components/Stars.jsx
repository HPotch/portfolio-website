import './Stars.css';
import ParallaxLayer from "./Parallax.jsx";

export default function Stars() {
  const mouseInfluence = 0.02;
    return (
        <div className="background-layer">
            <ParallaxLayer className="stars big-stars" depth={-10} mouseInfluence={mouseInfluence}/>
            <ParallaxLayer className="stars medium-stars" depth={-40} mouseInfluence={mouseInfluence}/>
            <ParallaxLayer className="stars small-stars" depth={-90} mouseInfluence={mouseInfluence}/>
        </div>
    )
}