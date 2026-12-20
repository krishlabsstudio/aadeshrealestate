import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useInView, animate } from "framer-motion";



export function Reveal({
  children,
  delay = 0,
  y = 65,
  className = "",
  direction = "up",
}) {
  const reduce = useReducedMotion();

  const offsets = {
    up: { y },
    down: { y: -y },
    left: { x: 80 },
    right: { x: -80 },
  };

  return (
    <motion.div
      className={className}
      initial={
        reduce
          ? false
          : {
              opacity: 0,
              ...offsets[direction],
              scale: 0.94,
              filter: "blur(12px)",
            }
      }
      whileInView={{
        opacity: 1,
        x: 0,
        y: 0,
        scale: 1,
        filter: "blur(0px)",
      }}
      viewport={{
        once: false,
        amount: 0.2,
      }}
      transition={{
        duration: 1.35,
        delay,
        ease: [0.16, 1, 0.3, 1],
      }}
    >
      {children}
    </motion.div>
  );
}



export function SectionTitle({ eyebrow, title, sub, light = false, center = false, action }) {
  return (
    <Reveal className={`mb-10 flex flex-wrap items-end justify-between gap-4 ${center ? "justify-center text-center" : ""}`}>
      <div>
        {eyebrow && <p className="mb-2 text-xs tracking-[0.3em] text-gold">{eyebrow}</p>}
        <h2 className={`text-3xl md:text-4xl ${light ? "text-white" : "text-forest"}`}>{title}</h2>
        {sub && <p className={`mt-2 max-w-xl ${light ? "text-white/70" : "text-charcoal/70"}`}>{sub}</p>}
      </div>
      {action}
    </Reveal>
  );
}



export function TextReveal({
  children,
  delay = 0,
  className = "",
}) {
  const reduce = useReducedMotion();

  const words = String(children ?? "").split(/\s+/);

  return (
    <motion.span
      aria-label={String(children ?? "")}
      className={`inline-flex flex-wrap ${className}`}
      initial={reduce ? false : "hidden"}
      whileInView="visible"
      viewport={{
        once: false,
        amount: 0.4,
      }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.12,
            delayChildren: delay,
          },
        },
      }}
    >
      {words.map((word, index) => (
        <motion.span
          key={`${index}-${word}`}
          aria-hidden="true"
          className="mr-[0.25em] inline-block"
          variants={{
            hidden: {
              opacity: 0,
              y: 55,
              scale: 0.85,
              filter: "blur(14px)",
            },
            visible: {
              opacity: 1,
              y: 0,
              scale: 1,
              filter: "blur(0px)",
              transition: {
                duration: 1.1,
                ease: [0.16, 1, 0.3, 1],
              },
            },
          }}
        >
          {word}
        </motion.span>
      ))}
    </motion.span>
  );
}



export function Counter({ to, suffix = "" }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, Number(to) || 0, { duration: 1.6, onUpdate: (x) => setV(Math.round(x)) });
    return () => c.stop();
  }, [inView, to]);
  return <span ref={ref}>{v}{suffix}</span>;
}

export function Empty({ text }) {
  return <div className="rounded-xl border border-dashed border-gold/50 bg-white/60 p-10 text-center text-charcoal/70">{text}</div>;
}

export function Spinner() {
  return <div className="flex justify-center p-10"><div className="h-8 w-8 animate-spin rounded-full border-2 border-gold border-t-transparent" /></div>;
}

export function PageHeader({ title, sub }) {
  return (
    <div className="bg-deep pb-14 pt-32 text-center">
      <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-4xl text-white md:text-5xl">{title}</motion.h1>
      <div className="mx-auto mt-4 h-px w-24 bg-gold" />
      {sub && <p className="mx-auto mt-4 max-w-xl px-5 text-white/70">{sub}</p>}
    </div>
  );
}

export const Container = ({ children, className = "" }) => <div className={`mx-auto max-w-7xl px-5 ${className}`}>{children}</div>;
