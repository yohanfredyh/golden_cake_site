export type NavItem = {
  href: string;
  label: string;
};

/** Navigation principale (en-tête). */
export const mainNav: NavItem[] = [
  { href: "/boutique-3d", label: "Boutique 3D" },
  { href: "/cake-toppers", label: "Cake Toppers" },
  { href: "/impression-comestible", label: "Impression comestible" },
  { href: "/personnalisation", label: "Personnalisation" },
  { href: "/galerie", label: "Galerie" },
  { href: "/a-propos", label: "À propos" },
  { href: "/contact", label: "Contact" },
];

/** Liens du pied de page, regroupés par colonne. */
export const footerNav: { title: string; items: NavItem[] }[] = [
  {
    title: "Créations",
    items: [
      { href: "/cake-toppers", label: "Cake Toppers" },
      { href: "/impression-comestible", label: "Impression comestible" },
      { href: "/personnalisation", label: "Personnaliser" },
      { href: "/galerie", label: "Galerie" },
    ],
  },
  {
    title: "Golden Cake",
    items: [
      { href: "/boutique-3d", label: "Boutique virtuelle 3D" },
      { href: "/a-propos", label: "Notre histoire" },
      { href: "/contact", label: "Contact" },
      { href: "/panier", label: "Mon panier" },
    ],
  },
];

/** Vrai si `pathname` correspond à `href` ou à l'une de ses sous-pages. */
export function isActivePath(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
