import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "ghost" | "success" | "danger";

const variants: Record<Variant, string> = {
	primary:
		"bg-brand text-white shadow-pop-brand hover:brightness-105 active:translate-y-0.5 active:shadow-none",
	ghost:
		"bg-paper text-ink border-2 border-line-strong shadow-pop hover:bg-paper-soft active:translate-y-0.5 active:shadow-none",
	success:
		"bg-success text-white shadow-pop active:translate-y-0.5 active:shadow-none",
	danger:
		"bg-danger text-white shadow-pop active:translate-y-0.5 active:shadow-none",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: Variant;
	fullWidth?: boolean;
	children: ReactNode;
}

export function Button({
	variant = "primary",
	fullWidth = false,
	className = "",
	children,
	...rest
}: ButtonProps) {
	return (
		<button
			type="button"
			{...rest}
			className={[
				"no-tap-highlight inline-flex items-center justify-center",
				"rounded-2xl px-5 py-3 text-sm uppercase tracking-wider",
				"transition-[transform,box-shadow,background] duration-100",
				"disabled:opacity-50 disabled:cursor-not-allowed",
				fullWidth ? "w-full" : "",
				variants[variant],
				className,
			].join(" ")}
		>
			{children}
		</button>
	);
}
