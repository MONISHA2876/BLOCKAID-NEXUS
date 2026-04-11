const AnimatedBackground = () => {
  return (
    <div className="animated-bg">
      {/* Background layer - large, very blurred */}
      <div className="blob blob-large blob-bg"></div>
      <div className="blob blob-large blob-bg-2"></div>

      {/* Mid layer - medium, moderate blur */}
      <div className="blob blob-medium blob-mid"></div>
      <div className="blob blob-medium blob-mid-2"></div>

      {/* Foreground layer - small, less blur */}
      <div className="blob blob-small blob-fg"></div>
      <div className="blob blob-small blob-fg-2"></div>

      {/* Glow spots */}
      <div className="glow-spot glow-top-left"></div>
      <div className="glow-spot glow-bottom-right"></div>

      {/* Grain texture overlay */}
      <div className="grain-overlay"></div>
    </div>
  );
};

export default AnimatedBackground;