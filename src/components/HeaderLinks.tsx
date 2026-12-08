import { useCallback, useEffect, useRef, useState } from 'react';

import { GlassLens } from './liquid-glass/glass-lens';

type Link = { href: string; text: string; external?: boolean };

type Props = {
	links: Link[];
};

/** The section a link points to on the home page (`/#about` → `about`). */
const sectionOf = (href: string) => (href.startsWith('/#') ? href.slice(2) : null);

const ArrowUpRight = () => (
	<svg
		aria-hidden
		width={12}
		height={12}
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={2}
		strokeLinecap="round"
		strokeLinejoin="round"
		className="opacity-60"
	>
		<path d="M17 7l-10 10M8 7h9v9" />
	</svg>
);

/**
 * Header links. The current section is marked by a pill that travels between sections as a glass
 * lens (the kit's GlassLens): on scroll, on click, and when it is dragged from one to another.
 */
export default function HeaderLinks({ links }: Props) {
	const [active, setActive] = useState<string | null>(null);
	// While a click scrolls the page, sections passing by must not pull the pill around
	const clickTarget = useRef<string | null>(null);

	useEffect(() => {
		const sections = links
			.map(link => sectionOf(link.href))
			.map(id => (id ? document.getElementById(id) : null))
			.filter((section): section is HTMLElement => !!section);
		if (!sections.length) return;

		const observer = new IntersectionObserver(
			entries => {
				entries.forEach(entry => {
					if (entry.isIntersecting && !clickTarget.current) setActive(entry.target.id);
				});
			},
			{ rootMargin: '-45% 0px -50% 0px' }
		);
		sections.forEach(section => observer.observe(section));
		return () => observer.disconnect();
	}, [links]);

	const releaseTimer = useRef(0);
	// Stable, so a second click replaces the scrollend listener instead of adding another
	const release = useCallback(() => {
		clickTarget.current = null;
		clearTimeout(releaseTimer.current);
	}, []);
	useEffect(
		() => () => {
			window.removeEventListener('scrollend', release);
			release();
		},
		[release]
	);
	const select = (section: string) => {
		setActive(section);
		clickTarget.current = section;
		window.addEventListener('scrollend', release, { once: true });
		clearTimeout(releaseTimer.current);
		releaseTimer.current = window.setTimeout(release, 1500);
	};

	return (
		<div
			data-glass-host=""
			role="tablist"
			aria-label="Sections"
			className="relative isolate flex items-center gap-0.5 select-none touch-pan-y"
		>
			<GlassLens value={active} />
			{links.map(link => {
				const section = sectionOf(link.href);
				const selected = !!section && section === active;
				return (
					<a
						key={link.href}
						className={
							'relative inline-flex items-center gap-0.5 px-3 h-10 rounded-[12px] text-sm whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-ring ' +
							(selected
								? 'text-foreground [[data-glass-traveling]_&]:text-foreground/60'
								: 'text-foreground/60 hover:text-foreground')
						}
						href={link.href}
						target={link.external ? '_blank' : '_self'}
						// GlassLens travels between the options marked as tabs: the sections of the home page
						role={section ? 'tab' : undefined}
						aria-selected={section ? selected : undefined}
						onClick={section ? () => select(section) : undefined}
						// Links would otherwise start a native link drag and cancel the lens's pointer events
						onDragStart={event => event.preventDefault()}
					>
						{selected && (
							<span
								aria-hidden
								data-glass-highlight=""
								// Opaque: the lens takes this colour as it is and drops its alpha, so a translucent
								// fill would show it near black while it lifts
								className="absolute inset-0 rounded-[12px] bg-[color-mix(in_srgb,hsl(var(--foreground))_8%,hsl(var(--background)))] dark:bg-[color-mix(in_srgb,hsl(var(--foreground))_15%,hsl(var(--background)))] [[data-glass-moving]_&]:opacity-0"
							/>
						)}
						<span className="relative z-20">{link.text}</span>
						{!!link.external && (
							<span className="relative z-20 flex">
								<ArrowUpRight />
							</span>
						)}
					</a>
				);
			})}
		</div>
	);
}
