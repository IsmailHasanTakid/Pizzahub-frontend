import type { LucideIcon } from "lucide-react";
import { Flame, Star } from "lucide-react";

type Chip = { icon: LucideIcon; title: string; sub: string; tone: string };

type Props = {
    badge: string;
    heading: string;
    text: string;
    chips: [Chip, Chip];
    floatTitle: string;
    floatSub: string;
};

// Pepperoni positions (cx, cy, r) on a 400x400 pizza
const PEPPERONI: [number, number, number][] = [
    [200, 118, 20], [272, 150, 19], [292, 222, 20], [250, 288, 19],
    [172, 296, 20], [112, 246, 19], [116, 168, 20], [200, 200, 22],
    [160, 224, 15], [240, 232, 15], [214, 160, 14], [166, 158, 13],
];

const LEAVES: [number, number, number][] = [
    [238, 118, 20], [150, 204, 140], [226, 262, 60], [128, 128, 310],
];

export default function AuthVisual({
    badge,
    heading,
    text,
    chips,
    floatTitle,
    floatSub,
}: Props) {
    return (
        <section className="relative hidden overflow-hidden bg-gradient-to-br from-[#C2410C] via-[#B91C1C] to-[#7F1D1D] lg:block">
            {/* Glows */}
            <div className="absolute -left-24 top-10 h-80 w-80 rounded-full bg-amber-400/30 blur-3xl" />
            <div className="absolute -bottom-24 right-0 h-96 w-96 rounded-full bg-orange-500/40 blur-3xl" />

            {/* Dot grid */}
            <div
                className="absolute inset-0 opacity-30"
                style={{
                    backgroundImage:
                        "radial-gradient(rgba(255,255,255,.5) 1px, transparent 1px)",
                    backgroundSize: "26px 26px",
                    maskImage:
                        "radial-gradient(circle at 50% 38%, black 0%, transparent 70%)",
                    WebkitMaskImage:
                        "radial-gradient(circle at 50% 38%, black 0%, transparent 70%)",
                }}
            />

            {/* Concentric rings */}
            <div className="absolute left-1/2 top-[38%] h-[26rem] w-[26rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10" />
            <div className="absolute left-1/2 top-[38%] h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/5" />

            {/* Pizza illustration */}
            <div className="absolute left-1/2 top-[38%] w-[19rem] -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_30px_40px_rgba(0,0,0,0.45)]">
                <svg viewBox="0 0 400 400" className="h-full w-full" aria-hidden="true">
                    <defs>
                        <radialGradient id="crust" cx="50%" cy="50%" r="50%">
                            <stop offset="88%" stopColor="#E9A441" />
                            <stop offset="100%" stopColor="#C97D1E" />
                        </radialGradient>
                        <radialGradient id="cheese" cx="45%" cy="40%" r="65%">
                            <stop offset="0%" stopColor="#FFE08A" />
                            <stop offset="100%" stopColor="#F5B63A" />
                        </radialGradient>
                        <radialGradient id="pep" cx="35%" cy="35%" r="70%">
                            <stop offset="0%" stopColor="#E5484D" />
                            <stop offset="100%" stopColor="#A31621" />
                        </radialGradient>
                    </defs>
                    <g>
                        <animateTransform
                            attributeName="transform"
                            type="rotate"
                            from="0 200 200"
                            to="360 200 200"
                            dur="90s"
                            repeatCount="indefinite"
                        />
                        <circle cx="200" cy="200" r="184" fill="url(#crust)" />
                        <circle cx="200" cy="200" r="184" fill="none" stroke="#B8731A" strokeWidth="2" opacity=".5" />
                        <circle cx="200" cy="200" r="160" fill="#C0392B" />
                        <circle cx="200" cy="200" r="152" fill="url(#cheese)" />
                        {/* Cheese bubbles */}
                        {[[150, 150, 9], [260, 190, 7], [210, 258, 8], [140, 262, 6], [270, 120, 6]].map(
                            ([x, y, r], i) => (
                                <circle key={i} cx={x} cy={y} r={r} fill="#FFF1C2" opacity=".7" />
                            )
                        )}
                        {/* Pepperoni */}
                        {PEPPERONI.map(([x, y, r], i) => (
                            <g key={i}>
                                <circle cx={x} cy={y + 2} r={r} fill="#000" opacity=".18" />
                                <circle cx={x} cy={y} r={r} fill="url(#pep)" />
                                <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.22} fill="#fff" opacity=".25" />
                            </g>
                        ))}
                        {/* Basil */}
                        {LEAVES.map(([x, y, rot], i) => (
                            <path
                                key={i}
                                d="M0 0 C10 -14 26 -14 34 0 C26 14 10 14 0 0Z"
                                fill="#2F9E44"
                                transform={`translate(${x} ${y}) rotate(${rot})`}
                            />
                        ))}
                        {/* Slice cuts */}
                        {[0, 45, 90, 135].map((a) => (
                            <line
                                key={a}
                                x1="200" y1="40" x2="200" y2="360"
                                stroke="#8B4A12" strokeWidth="2.5" opacity=".35"
                                transform={`rotate(${a} 200 200)`}
                            />
                        ))}
                    </g>
                </svg>
            </div>

            {/* Floating rating card */}
            <div className="absolute right-8 top-8 flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-white shadow-xl backdrop-blur-md">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400 text-stone-900">
                    <Star size={18} fill="currentColor" />
                </span>
                <div>
                    <p className="text-sm font-bold leading-tight">{floatTitle}</p>
                    <p className="text-xs text-white/70">{floatSub}</p>
                </div>
            </div>

            {/* Bottom content */}
            <div className="absolute inset-x-0 bottom-0 p-10 text-white">
                <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold backdrop-blur-md">
                    <Flame size={14} className="text-amber-300" />
                    {badge}
                </span>

                <h2 className="max-w-md text-4xl font-black leading-[1.1] tracking-tight">
                    {heading}
                </h2>
                <p className="mt-4 max-w-sm text-sm leading-7 text-white/80">
                    {text}
                </p>

                <div className="mt-8 grid grid-cols-2 gap-3">
                    {chips.map(({ icon: Icon, title, sub, tone }) => (
                        <div
                            key={title}
                            className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-md"
                        >
                            <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${tone}`}>
                                <Icon size={17} />
                            </span>
                            <div>
                                <p className="text-sm font-bold leading-tight">{title}</p>
                                <p className="text-xs text-white/70">{sub}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}