import { Link } from 'react-router-dom'

const styles = {
  primary: 'bg-brand text-white hover:bg-brand-dark focus-visible:outline-brand',
  secondary: 'bg-white text-ink hover:bg-cream focus-visible:outline-brand',
  ghost: 'bg-transparent text-ink hover:bg-black/5 focus-visible:outline-brand',
}

export default function Button({ children, to, href, variant = 'primary', className = '', ...props }) {
  const classes = `inline-flex min-h-12 items-center justify-center rounded-full px-6 text-sm font-bold transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 active:scale-[.98] disabled:pointer-events-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${styles[variant]} ${className}`

  if (to) return <Link to={to} className={classes} {...props}>{children}</Link>
  if (href) return <a href={href} className={classes} {...props}>{children}</a>
  return <button className={classes} {...props}>{children}</button>
}
