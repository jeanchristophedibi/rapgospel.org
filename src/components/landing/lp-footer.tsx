import Image from "next/image";
import Link from "next/link";

export function LpFooter() {
  return (
    <footer>
      <div className="wrap">
        <Image src="/brand/mark-light.png" alt="Rap Gospel" width={40} height={40} />
        <nav aria-label="Pied de page">
          <Link href="/about">À propos</Link><Link href="/contact">Contact</Link><Link href="/privacy">Confidentialité</Link><Link href="/cookies">Cookies</Link><Link href="/terms_and_conditions">Conditions</Link>
        </nav>
        <span className="mono">Rap Gospel</span>
      </div>
    </footer>
  );
}
