export function Button({ className = "", ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={`bg-linear-to-r from-[#735C00] to-[#F1CA50] text-white rounded-3xl py-3 px-4 font-bold hover:from-[#735C00] hover:to-[#735C00] hover:cursor-pointer transition-colors duration-300 ${className}`}
      {...props}
    />
  );
}