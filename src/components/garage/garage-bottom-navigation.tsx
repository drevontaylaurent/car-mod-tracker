import Link from "next/link";

interface GarageBottomNavigationProps {
  active?: "profile" | "garage";
}

export function GarageBottomNavigation({
  active = "garage",
}: GarageBottomNavigationProps) {
  return (
    <nav className="garage-home-nav" aria-label="Home hub navigation">
      <Link
        href="/profile"
        aria-current={active === "profile" ? "page" : undefined}
      >
        Profile
      </Link>
      <Link
        href="/garage"
        aria-current={active === "garage" ? "page" : undefined}
      >
        Garage
      </Link>
      <button type="button" disabled aria-disabled="true">
        Community
        <span className="garage-home-nav__badge">COMING SOON</span>
      </button>
    </nav>
  );
}
