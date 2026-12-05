import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
gsap.registerPlugin(ScrollTrigger, useGSAP);
export { gsap, ScrollTrigger, useGSAP };
export const motion = {
  ease: "power3.out",
  switchEase: "power3.inOut",
  carousel: 0.72,
  reveal: 0.76,
  image: 1.05,
};
export const reduced = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;
