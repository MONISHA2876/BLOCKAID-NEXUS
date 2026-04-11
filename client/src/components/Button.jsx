const Button = ({ children, variant = "primary", loading = false, ...props }) => {
  const className = variant === "ghost" ? "btn ghost" : "btn";
  return (
    <button className={className} disabled={loading || props.disabled} {...props}>
      {loading ? "Please wait..." : children}
    </button>
  );
};

export default Button;
