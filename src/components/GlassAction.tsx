import type { ButtonHTMLAttributes } from 'react';

import { GlassLayer } from './liquid-glass/glass-layer';

/**
 * A button of clear liquid glass that bends the page behind it, as the kit's GlassButton puts the
 * glass on any element: the glass layer is the host's first child and the host keeps its CSS look
 * until the glass draws.
 */
export default function GlassAction({ className, children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
	return (
		<button
			type="button"
			data-glass-host=""
			// Once the glass draws, it draws the rim: the outline variant's CSS outline would be a second one
			className={`${className ?? ''} data-glass-ready:outline-none`}
			// The theme toggle's script marks the button before it hydrates
			suppressHydrationWarning
			{...rest}
		>
			<GlassLayer material="clear" />
			{children}
		</button>
	);
}
