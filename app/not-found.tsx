import Link from "next/link";
import { Parchment, WallStrip } from "@/components/Layers";
export default function NotFound() {
  return (
    <>
      <WallStrip />
      <Parchment>
        <div className="mx-auto max-w-xl px-5 text-center">
          <p className="label text-gold">404</p>
          <h1 className="display mt-4 text-6xl">This page has wandered off</h1>
          <p className="mt-5 text-mute">
            The page you&apos;re looking for doesn&apos;t exist or has moved.
          </p>
          <Link href="/shop" className="btn btn-dark mt-8">
            Explore the Collection
          </Link>
        </div>
      </Parchment>
    </>
  );
}
