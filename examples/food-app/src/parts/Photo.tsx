// A food photo from the folder public/photos. The photographers are listed there in CREDITS.md.
export default function Photo({ name }: { name: string }) {
  return <img className="photo" src={`${import.meta.env.BASE_URL}photos/${name}.webp`} alt="" loading="lazy" />;
}
