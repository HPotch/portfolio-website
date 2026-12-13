import React from 'react';
import './Subtitle.css';

const Subtitle = React.forwardRef((props, ref) => {
  return (
    <div className="subtitle-wrapper">
      <p ref={ref} {...props} className="subtitle-text">
        Maas Regieli's creative project.
      </p>
    </div>
  );
});

export default Subtitle;