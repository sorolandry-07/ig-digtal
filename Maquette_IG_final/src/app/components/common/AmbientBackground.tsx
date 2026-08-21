/**
 * Fond ambiant discret pour les espaces "standalone" (rôles externes : inspecteur, préfet,
 * structure, syndicat, directeur de cabinet). Même langage visuel que la page de connexion
 * (halos radiaux + grille de points) mais très atténué — un écran de travail, pas un écran d'accueil.
 */
export function AmbientBackground() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none" style={{ zIndex: 0 }}>
      <div
        className="absolute rounded-full"
        style={{
          width: 640,
          height: 640,
          top: -300,
          right: -220,
          background: "radial-gradient(circle, rgba(230, 126, 34,0.07) 0%, rgba(230, 126, 34,0) 70%)",
        }}
      />
      <div
        className="absolute rounded-full"
        style={{
          width: 560,
          height: 560,
          bottom: -260,
          left: -200,
          background: "radial-gradient(circle, rgba(31,122,77,0.06) 0%, rgba(31,122,77,0) 70%)",
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: "radial-gradient(rgba(44,62,80,0.05) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
          maskImage: "radial-gradient(circle at 50% 0%, black 0%, transparent 65%)",
          WebkitMaskImage: "radial-gradient(circle at 50% 0%, black 0%, transparent 65%)",
        }}
      />
    </div>
  );
}
