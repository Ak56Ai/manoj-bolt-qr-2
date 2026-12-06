export function AdBanner({ hideAds = false }: { hideAds?: boolean }) {
  if (hideAds) return null;
  return <div className="mx-auto flex h-[50px] w-[320px] items-center justify-center border border-black/10 bg-white text-[10px] font-bold uppercase tracking-[0.28em] text-black/25">Ad</div>;
}
