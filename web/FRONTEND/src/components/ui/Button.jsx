function Button({ children, variant = "primary", type = "button", className = "", disabled = false, onClick, ...props }) {
  const variantClass = variant === "secondary" ? "secondary-button" : "primary-button";
  return (
    <button
      type={type}
      className={`${variantClass} ${className}`.trim()}
      disabled={disabled}
      onClick={onClick}
      {...props}
    >
      {children}
    </button>
  );
}

export default Button;
