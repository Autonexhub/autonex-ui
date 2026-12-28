/** Una foto inventada para la mitad derecha de la pantalla de entrar: manchas de color desenfocadas, con grano. */
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" preserveAspectRatio="xMidYMid slice">
<defs>
<filter id="b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="90"/></filter>
<filter id="g"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .35 0"/></filter>
</defs>
<rect width="800" height="1000" fill="#1c3f8f"/>
<g filter="url(#b)">
<ellipse cx="180" cy="180" rx="330" ry="210" fill="#7aa7ff"/>
<ellipse cx="650" cy="420" rx="300" ry="240" fill="#f4b183"/>
<ellipse cx="260" cy="640" rx="280" ry="200" fill="#2f6bff"/>
<ellipse cx="610" cy="900" rx="360" ry="190" fill="#0c2250"/>
<ellipse cx="420" cy="330" rx="120" ry="80" fill="#fdf0e2"/>
</g>
<rect width="800" height="1000" filter="url(#g)" opacity=".4"/>
</svg>`;

export const COVER_ART = `data:image/svg+xml,${encodeURIComponent(svg)}`;
